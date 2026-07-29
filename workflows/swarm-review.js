export const meta = {
  name: 'swarm-review',
  description: 'Review a scope along several independent dimensions in parallel, verify each finding, then merge into one ranked report',
  whenToUse: 'A branch, a PR, a module or a feature that deserves more than one lens: correctness, security, performance, tests, architecture, maintainability.',
  phases: [
    { title: 'Scope', detail: 'resolve what to review' },
    { title: 'Review', detail: 'one agent per dimension' },
    { title: 'Verify', detail: 'independent refutation per finding' },
    { title: 'Merge', detail: 'dedupe, correlate, rank' },
  ],
}

// args: { scope?: "git diff main...HEAD" | "src/payments/**", dimensions?: [...],
//         model?: "sonnet", strict?: true }
const A = args || {}
const SCOPE = A.scope || 'the files changed on the current branch versus its merge base'
const FAN_MODEL = A.model || 'sonnet'
const STRICT = A.strict !== false

const ALL_DIMENSIONS = [
  {
    key: 'correctness',
    lens: 'Logic defects: off-by-one, wrong operator, inverted condition, unhandled null, ' +
          'race condition, incorrect state transition, wrong default.',
  },
  {
    key: 'security',
    lens: 'OWASP Top 10:2025. Broken access control (including SSRF), security ' +
          'misconfiguration, supply chain, cryptographic failures, injection, insecure ' +
          'design, authentication failures, integrity failures, logging and alerting gaps, ' +
          'and mishandling of exceptional conditions - especially error paths that fail open ' +
          'or skip an authorization check.',
  },
  {
    key: 'error-handling',
    lens: 'Swallowed exceptions, silent fallbacks that mask failure, catch blocks that log ' +
          'and continue with invalid state, promises without rejection handling, error paths ' +
          'that leave partial writes behind.',
  },
  {
    key: 'performance',
    lens: 'N+1 queries, missing indexes on filtered columns, unbounded result sets, work ' +
          'inside loops that could be hoisted, synchronous I/O on a hot path, missing ' +
          'pagination, accidental quadratic behaviour.',
  },
  {
    key: 'tests',
    lens: 'Changed behaviour with no test, tests asserting implementation instead of ' +
          'behaviour, missing negative and boundary cases, tests that cannot fail, fixtures ' +
          'containing credential-shaped strings.',
  },
  {
    key: 'architecture',
    lens: 'Boundary violations, a layer reaching past its neighbour, duplicated domain logic, ' +
          'coupling that will make the next change expensive, abstractions with exactly one ' +
          'implementation and no second caller in sight.',
  },
]

const requested = Array.isArray(A.dimensions) && A.dimensions.length
  ? A.dimensions.map(String)
  : null
const matched = requested
  ? ALL_DIMENSIONS.filter((d) => requested.indexOf(d.key) !== -1)
  : ALL_DIMENSIONS
const unmatched = requested
  ? requested.filter((k) => ALL_DIMENSIONS.every((d) => d.key !== k))
  : []
// An unrecognised dimension list must not silently produce a zero-agent review.
const DIMENSIONS = matched.length ? matched : ALL_DIMENSIONS

const FINDINGS_SCHEMA = {
  type: 'object',
  required: ['findings'],
  properties: {
    findings: {
      type: 'array',
      items: {
        type: 'object',
        required: ['file', 'line', 'summary', 'failure_scenario', 'severity'],
        properties: {
          file: { type: 'string' },
          line: { type: 'integer' },
          summary: { type: 'string' },
          failure_scenario: { type: 'string' },
          severity: { type: 'string', enum: ['P0', 'P1', 'P2', 'P3'] },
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
    reason: { type: 'string' },
    unverifiable: { type: 'boolean' },
    severity_correction: { type: 'string', enum: ['P0', 'P1', 'P2', 'P3'] },
  },
}

phase('Scope')
log('Reviewing: ' + SCOPE + ' across ' + DIMENSIONS.length + ' dimensions')
if (unmatched.length) {
  log('Unrecognised dimensions ignored: ' + unmatched.join(', ') +
      ' (valid: ' + ALL_DIMENSIONS.map((d) => d.key).join(', ') + ')')
}

const RETURN_CONTRACT =
  '\n\nRETURN: only defects anchored to file:line. Write failure_scenario as concrete ' +
  'inputs or state, then the wrong outcome. If you cannot write that sentence, do not ' +
  'report the item. Max 12 findings, most severe first. An empty list is a valid answer ' +
  'and is better than padding. Report the location and shape of any secret, never its value.'

// pipeline, not parallel: security findings start verifying while architecture is still reading
const reviewed = await pipeline(
  DIMENSIONS,
  (d) => agent(
    'You are reviewing for ONE dimension only: ' + d.key + '.\n\n' +
    'SCOPE: ' + SCOPE + '\n' +
    'LENS: ' + d.lens + '\n' +
    'EXCLUDE: every other dimension - ' +
    DIMENSIONS.filter((x) => x.key !== d.key).map((x) => x.key).join(', ') +
    ' - is covered by another agent. Do not duplicate their work.' +
    RETURN_CONTRACT,
    { label: 'review:' + d.key, phase: 'Review', schema: FINDINGS_SCHEMA, model: FAN_MODEL },
  ),
  (res, d) => {
    // A dimension whose reviewer died is NOT a dimension that found nothing.
    if (!res) return [{ dimension: d.key, status: 'DIMENSION_FAILED', file: '', line: 0,
                        summary: 'reviewer returned nothing', failure_scenario: '',
                        severity: 'P3', fix: '', refutation: '' }]
    const findings = res.findings || []
    if (!findings.length) return [{ dimension: d.key, status: 'DIMENSION_CLEAN', file: '', line: 0,
                                    summary: '', failure_scenario: '', severity: 'P3',
                                    fix: '', refutation: '' }]
    return parallel(findings.map((f) => () =>
      agent(
        'Try to REFUTE this review finding. Default to refuted=true when uncertain.\n\n' +
        'DIMENSION: ' + d.key + '\n' +
        'CLAIM: ' + f.summary + '\n' +
        'LOCATION: ' + f.file + ':' + f.line + '\n' +
        'ALLEGED FAILURE: ' + f.failure_scenario + '\n\n' +
        'Open the cited line. If it does not contain what the claim says, refuted. ' +
        'Look for a guard the reviewer missed. Try to construct concrete inputs producing ' +
        'the failure; no failing case means refuted. Correct the severity if the reviewer ' +
        'got reachability wrong. Set unverifiable=true only when you genuinely could not check.',
        { label: 'verify:' + d.key + ':' + f.file + ':' + f.line, phase: 'Verify',
          schema: VERDICT_SCHEMA, effort: 'high' },
      ).then((v) => ({
        dimension: d.key,
        file: f.file,
        line: f.line,
        summary: f.summary,
        failure_scenario: f.failure_scenario,
        severity: (v && v.severity_correction) ? v.severity_correction : f.severity,
        fix: f.fix || '',
        status: !v ? 'UNVERIFIED'
          : (v.unverifiable ? 'UNVERIFIED' : (v.refuted ? 'REFUTED' : 'CONFIRMED')),
        refutation: v && v.refuted ? v.reason : '',
      })),
    ))
  },
)

const rows = reviewed.flat().filter(Boolean)
const markers = rows.filter((f) => f.status === 'DIMENSION_FAILED' || f.status === 'DIMENSION_CLEAN')
const all = rows.filter((f) => f.status !== 'DIMENSION_FAILED' && f.status !== 'DIMENSION_CLEAN')

const confirmed = all.filter((f) => f.status === 'CONFIRMED')
const unverified = all.filter((f) => f.status === 'UNVERIFIED')
const refuted = all.filter((f) => f.status === 'REFUTED')
// In non-strict mode unverified findings ship too - but they are reported once, as
// unverified, not counted twice.
const kept = STRICT ? confirmed : confirmed.concat(unverified)

const failedDims = markers.filter((m) => m.status === 'DIMENSION_FAILED').map((m) => m.dimension)
const cleanDims = markers.filter((m) => m.status === 'DIMENSION_CLEAN').map((m) => m.dimension)
const missingDims = DIMENSIONS
  .filter((d) => rows.every((f) => f.dimension !== d.key))
  .map((d) => d.key)

log(kept.length + ' kept, ' + refuted.length + ' refuted, ' + unverified.length +
    ' unverified, ' + failedDims.length + ' dimensions failed')

phase('Merge')

const COVERAGE =
  'DIMENSIONS REVIEWED: ' + DIMENSIONS.map((d) => d.key).join(', ') + '\n' +
  'REVIEWED AND CLEAN: ' + (cleanDims.length ? cleanDims.join(', ') : 'none') + '\n' +
  'DIMENSIONS THAT FAILED TO RUN (NOT clean - uncovered): ' +
    (failedDims.concat(missingDims).length ? failedDims.concat(missingDims).join(', ') : 'none') + '\n' +
  'REFUTED DURING VERIFICATION: ' + refuted.length + '\n' +
  'UNVERIFIED: ' + unverified.length

let report
if (kept.length) {
  report = await agent(
    'Merge these verified review findings into one report.\n\n' +
    'SCOPE: ' + SCOPE + '\n' + COVERAGE + '\n\n' +
    'FINDINGS (JSON):\n' + JSON.stringify(kept, null, 1) + '\n\n' +
    'Apply the full synthesis procedure you carry. Deduplicate across dimensions - two ' +
    'agents finding the same line is agreement, not two findings; record both as sources ' +
    'and raise confidence, not severity. Identify shared root causes and report the cause ' +
    'once with its symptoms beneath it. Call out any pair that compounds into a higher ' +
    'combined severity, and state that severity explicitly. Rank by severity then blast ' +
    'radius. Markdown, tables for P1 and below, no emoji. The Coverage section must ' +
    'distinguish dimensions that were reviewed and clean from dimensions that failed to run.',
    { label: 'merge', phase: 'Merge', agentType: 'swarm-turbo-synthesizer', effort: 'high' },
  )
}
if (!report) {
  report = 'No findings survived verification across ' + DIMENSIONS.length +
    ' dimensions for: ' + SCOPE + '.\n' + COVERAGE
}

return {
  scope: SCOPE,
  dimensions: DIMENSIONS.map((d) => d.key),
  dimensions_reviewed_clean: cleanDims,
  dimensions_failed: failedDims.concat(missingDims),
  kept: kept,
  refuted_count: refuted.length,
  unverified: unverified,
  report: report,
}
