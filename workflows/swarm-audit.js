export const meta = {
  name: 'swarm-audit',
  description: 'Audit every file in a scope for one specific issue, then adversarially verify each finding before reporting it',
  whenToUse: 'A codebase-wide sweep for a single class of problem: missing auth checks, unvalidated input, unhandled errors, hardcoded secrets, N+1 queries.',
  phases: [
    { title: 'Discover', detail: 'list the files in scope' },
    { title: 'Audit', detail: 'one agent per file' },
    { title: 'Verify', detail: 'independent refutation attempts, strict majority must survive' },
    { title: 'Report', detail: 'dedupe, rank, cite' },
  ],
}

// args: { scope: "src/routes/**/*.ts", issue: "missing authentication checks",
//         maxFiles?: number, votes?: 1..5, model?: "sonnet", maxPerFile?: 8 }
const A = args || {}
const SCOPE = A.scope || 'src/**/*'
const ISSUE = A.issue || 'security defects reachable from untrusted input'
const VOTES = Math.min(Math.max(Number(A.votes) || 3, 1), 5)
const MAX_PER_FILE = Math.min(Math.max(Number(A.maxPerFile) || 6, 1), 12)
const FAN_MODEL = A.model || 'sonnet'

// The runtime hard-caps a run at 1000 agent() calls and throws past it. Each file
// costs 1 audit + (findings x VOTES) verifiers. Derive the file cap from that budget
// instead of letting the run die silently two thirds of the way through.
const PER_FILE_COST = 1 + MAX_PER_FILE * VOTES
const CAP = Math.max(5, Math.floor(900 / PER_FILE_COST))
const REQUESTED = Number(A.maxFiles) || CAP
const MAX_FILES = Math.min(REQUESTED, CAP)

const FILES_SCHEMA = {
  type: 'object',
  required: ['files'],
  properties: { files: { type: 'array', items: { type: 'string' } } },
}

const FINDINGS_SCHEMA = {
  type: 'object',
  required: ['findings'],
  properties: {
    findings: {
      type: 'array',
      items: {
        type: 'object',
        required: ['line', 'summary', 'failure_scenario', 'severity'],
        properties: {
          line: { type: 'integer' },
          summary: { type: 'string' },
          failure_scenario: { type: 'string' },
          severity: { type: 'string', enum: ['P0', 'P1', 'P2', 'P3'] },
          category: { type: 'string' },
          fix: { type: 'string' },
        },
      },
    },
  },
}

const VERDICT_SCHEMA = {
  type: 'object',
  required: ['refuted', 'reason'],
  properties: {
    refuted: { type: 'boolean' },
    unverifiable: { type: 'boolean' },
    reason: { type: 'string' },
    severity_correction: { type: 'string', enum: ['P0', 'P1', 'P2', 'P3'] },
  },
}

phase('Discover')
log('Scope: ' + SCOPE + ' | Issue: ' + ISSUE)
if (REQUESTED > CAP) {
  log('maxFiles reduced from ' + REQUESTED + ' to ' + CAP +
      ' to stay under the 1000-agent run cap at ' + VOTES + ' votes per finding')
}

let found = null
try {
  found = await agent(
    'List every source file matching ' + SCOPE + ' in this repository. ' +
    'Exclude node_modules, dist, build, target, vendor, .git, __pycache__, .venv, ' +
    'lockfiles, minified bundles and generated code. ' +
    'Return repo-relative paths only, at most ' + MAX_FILES + '.',
    { schema: FILES_SCHEMA, phase: 'Discover', model: 'haiku', effort: 'low', label: 'discover' },
  )
} catch (e) {
  return { error: 'Discovery failed: ' + (e && e.message ? e.message : String(e)), findings: [] }
}

const files = (found && Array.isArray(found.files) ? found.files : []).slice(0, MAX_FILES)
if (!files.length) return { error: 'No files matched ' + SCOPE, files_scanned: 0, confirmed: [] }
log(files.length + ' files in scope, up to ' + PER_FILE_COST + ' agents each')

const audited = await pipeline(
  files,
  // stage 1 - audit one file
  (file) => agent(
    'Audit this one file for: ' + ISSUE + '\n\n' +
    'FILE: ' + file + '\n\n' +
    'METHOD: read the file; for each candidate, decide whether untrusted input or ' +
    'untrusted state can actually reach it; look for a guard elsewhere in the file ' +
    'before reporting.\n' +
    'RETURN: only defects you can anchor to a line number in this file. ' +
    'Write failure_scenario as concrete inputs or state, then the wrong outcome. ' +
    'If you cannot write that sentence, do not report the item. ' +
    'Max ' + MAX_PER_FILE + ' findings, most severe first. ' +
    'An empty list is a valid and common answer, and is better than padding.\n' +
    'Report the location and shape of any secret, never its value.',
    { label: file, phase: 'Audit', schema: FINDINGS_SCHEMA, model: FAN_MODEL },
  ),
  // stage 2 - adversarially verify every finding from that file
  (res, file) => {
    if (!res) return [{ file: file, status: 'AUDIT_FAILED', summary: 'audit agent returned nothing' }]
    const findings = (res.findings || []).slice(0, MAX_PER_FILE)
    if (!findings.length) return []
    return parallel(findings.map((f) => () =>
      parallel(Array.from({ length: VOTES }, (_, i) => () =>
        agent(
          'Try to REFUTE this claim. Default to refuted=true when uncertain.\n\n' +
          'CLAIM: ' + f.summary + '\n' +
          'LOCATION: ' + file + ':' + f.line + '\n' +
          'ALLEGED FAILURE: ' + f.failure_scenario + '\n\n' +
          'METHOD (independent pass ' + (i + 1) + '): open the cited line. If it does not ' +
          'contain what the claim says, refuted. Then look for a guard the original ' +
          'reviewer may have missed - validation upstream, a database constraint, a type ' +
          'narrowing, a caller that already checked. Then try to construct concrete inputs ' +
          'that produce the failure. No failing case means refuted.\n' +
          'Set unverifiable=true ONLY when you genuinely could not check - a missing ' +
          'environment, an unreadable file. Unverifiable is not the same as refuted and ' +
          'must never be reported as one.\n' +
          'Set severity_correction only if the original severity misjudged reachability.',
          { label: 'verify:' + file + ':' + f.line, phase: 'Verify',
            schema: VERDICT_SCHEMA, effort: 'high' },
        ),
      )).then((votes) => {
        const good = votes.filter(Boolean)
        const survived = good.filter((v) => !v.refuted && !v.unverifiable).length
        const unver = good.filter((v) => v.unverifiable).length
        const corrected = good.map((v) => v.severity_correction).filter(Boolean)[0]
        let status
        if (good.length === 0) status = 'UNVERIFIED'
        else if (survived > good.length / 2) status = 'CONFIRMED'
        else if (unver === good.length) status = 'UNVERIFIED'
        else status = 'REFUTED'
        return {
          file: file,
          line: f.line,
          summary: f.summary,
          failure_scenario: f.failure_scenario,
          severity: corrected || f.severity,
          category: f.category || 'unspecified',
          fix: f.fix || '',
          votes_total: good.length,
          votes_survived: survived,
          status: status,
          refutations: good.filter((v) => v.refuted).map((v) => v.reason),
        }
      }),
    ))
  },
)

const all = audited.flat().filter(Boolean)
const broken = all.filter((f) => f.status === 'AUDIT_FAILED')
const confirmed = all.filter((f) => f.status === 'CONFIRMED')
const unverified = all.filter((f) => f.status === 'UNVERIFIED')
const refuted = all.filter((f) => f.status === 'REFUTED')

log(confirmed.length + ' confirmed, ' + unverified.length + ' unverified, ' +
    refuted.length + ' refuted, ' + broken.length + ' files failed to audit')

phase('Report')

const RANK = { P0: 8, P1: 4, P2: 2, P3: 1 }
confirmed.sort((a, b) => (RANK[b.severity] || 0) - (RANK[a.severity] || 0))

let report
if (confirmed.length) {
  report = await agent(
    'Write the final audit report from these verified findings.\n\n' +
    'SCOPE: ' + SCOPE + '\nISSUE: ' + ISSUE + '\n' +
    'FILES SCANNED: ' + (files.length - broken.length) + ' of ' + files.length + '\n' +
    'FILES THAT FAILED TO AUDIT: ' + broken.length +
    (broken.length ? ' (' + broken.map((b) => b.file).join(', ') + ')' : '') + '\n' +
    'REFUTED DURING VERIFICATION: ' + refuted.length + '\n' +
    'UNVERIFIED: ' + unverified.length + '\n\n' +
    'FINDINGS (JSON):\n' + JSON.stringify(confirmed, null, 1) + '\n\n' +
    'Apply the full synthesis procedure you carry. Deduplicate findings within 5 lines ' +
    'of each other in the same file. Group 5 or more instances of the same defect into ' +
    'one pattern with a file list. Call out any pair of findings that compound into a ' +
    'higher severity than either alone, and state the combined severity explicitly. ' +
    'Order by severity, then by blast radius. Markdown, tables for P1 and below, no emoji. ' +
    'The Coverage section must name the files that failed to audit and the unverified count.',
    { label: 'synthesize', phase: 'Report', agentType: 'swarm-turbo-synthesizer', effort: 'high' },
  )
}
if (!report) {
  report = 'No findings survived verification. ' + (files.length - broken.length) +
    ' of ' + files.length + ' files scanned for: ' + ISSUE + '. ' +
    refuted.length + ' candidate findings were refuted, ' + unverified.length +
    ' were unverified, ' + broken.length + ' files failed to audit.'
}

return {
  scope: SCOPE,
  issue: ISSUE,
  votes_per_finding: VOTES,
  files_requested: files.length,
  files_audited: files.length - broken.length,
  files_failed: broken.map((b) => b.file),
  confirmed: confirmed,
  unverified: unverified,
  refuted_count: refuted.length,
  report: report,
}
