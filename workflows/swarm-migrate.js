export const meta = {
  name: 'swarm-migrate',
  description: 'Migrate many files in parallel, one agent per file, verifying every result independently and reporting failures separately',
  whenToUse: 'A mechanical change repeated across many files: a framework or library migration, an API rename, a lint rule applied repo-wide, a test-framework switch.',
  phases: [
    { title: 'Plan', detail: 'discover targets and derive the transformation rules' },
    { title: 'Migrate', detail: 'one agent per file' },
    { title: 'Verify', detail: 'independent check of every migrated file' },
    { title: 'Report', detail: 'what landed, what did not, what needs a human' },
  ],
}

// args: { from: "styled-components", to: "Tailwind", scope?: "src/components/**",
//         maxFiles?: number, dryRun?: boolean, verifyCmd?: "npx tsc --noEmit" }
//
// No worktree isolation here, deliberately. pipeline() gives one agent per file and the
// files are disjoint, so there is nothing to conflict over - and a worktree would strand
// every migration in a throwaway checkout that the verifier (a separate agent, in the
// real tree) could not see. Worktrees are for agents that contend for the SAME file.
const A = args || {}
if (!A.from || !A.to) {
  return {
    error: 'swarm-migrate needs args: { from, to }. Example: ' +
           'args: { from: "styled-components", to: "Tailwind", scope: "src/components/**" }',
  }
}

const FROM = String(A.from)
const TO = String(A.to)
const SCOPE = A.scope || 'src/**/*'
const DRY_RUN = A.dryRun === true
const VERIFY_CMD = A.verifyCmd || ''
// 2 agents per file (migrate + verify) against the 1000-agent run cap.
const MAX_FILES = Math.min(Number(A.maxFiles) || 150, 400)

const FILES_SCHEMA = {
  type: 'object',
  required: ['files'],
  properties: {
    files: { type: 'array', items: { type: 'string' } },
    notes: { type: 'string' },
  },
}

const PLAN_SCHEMA = {
  type: 'object',
  required: ['rules', 'risks'],
  properties: {
    rules: { type: 'array', items: { type: 'string' } },
    risks: { type: 'array', items: { type: 'string' } },
    manual_only: { type: 'array', items: { type: 'string' } },
  },
}

const RESULT_SCHEMA = {
  type: 'object',
  required: ['status', 'summary'],
  properties: {
    status: { type: 'string', enum: ['migrated', 'skipped', 'failed', 'needs_human'] },
    summary: { type: 'string' },
    changes: { type: 'array', items: { type: 'string' } },
    blockers: { type: 'array', items: { type: 'string' } },
  },
}

const CHECK_SCHEMA = {
  type: 'object',
  required: ['ok', 'reason'],
  properties: {
    ok: { type: 'boolean' },
    reason: { type: 'string' },
    behaviour_changed: { type: 'boolean' },
    leftovers: { type: 'array', items: { type: 'string' } },
  },
}

phase('Plan')
log('Migrating ' + FROM + ' -> ' + TO + ' across ' + SCOPE + (DRY_RUN ? ' (DRY RUN)' : ''))

// Discovery and rule derivation are independent, and every migration agent needs the
// full rule set before it starts - so a barrier is genuinely correct here.
const planning = await parallel([
  () => agent(
    'List every file matching ' + SCOPE + ' that actually uses ' + FROM + '. ' +
    'Do not list files that merely mention it in a comment or a lockfile. ' +
    'Exclude node_modules, dist, build, target, vendor, .git and generated code. ' +
    'Return repo-relative paths, at most ' + MAX_FILES + '. ' +
    'Put anything ambiguous in notes rather than in files.',
    { schema: FILES_SCHEMA, phase: 'Plan', model: 'haiku', effort: 'low', label: 'discover' },
  ),
  () => agent(
    'Derive the transformation rules for migrating from ' + FROM + ' to ' + TO +
    ' in THIS repository.\n\n' +
    'Read 3 to 5 representative files that use ' + FROM + ', plus the project config for ' +
    TO + ' if it exists. Base the rules on what this codebase actually does, not on the ' +
    'general documentation for either library.\n\n' +
    'rules: concrete, mechanical, checkable - each one a transformation a careful reader ' +
    'could apply without judgement.\n' +
    'risks: what could silently change behaviour rather than fail loudly.\n' +
    'manual_only: patterns that must not be migrated automatically, and why.',
    { schema: PLAN_SCHEMA, phase: 'Plan', effort: 'high', label: 'derive rules' },
  ),
])

const disco = planning[0]
const plan = planning[1]
const files = (disco && Array.isArray(disco.files) ? disco.files : []).slice(0, MAX_FILES)

if (!files.length) return { error: 'No files use ' + FROM + ' under ' + SCOPE, files: [] }
if (!plan || !Array.isArray(plan.rules) || !plan.rules.length) {
  return { error: 'Could not derive transformation rules - refusing to migrate blind', files: files }
}

log(files.length + ' files to migrate, ' + plan.rules.length + ' rules, ' +
    (plan.risks || []).length + ' risks identified')

const RULES_BLOCK =
  'TRANSFORMATION RULES:\n' + plan.rules.map((r, i) => (i + 1) + '. ' + r).join('\n') +
  '\n\nRISKS TO AVOID:\n' + ((plan.risks || []).map((r) => '- ' + r).join('\n') || '- none listed') +
  '\n\nDO NOT AUTO-MIGRATE:\n' +
  ((plan.manual_only || []).map((r) => '- ' + r).join('\n') || '- nothing listed')

const migrated = await pipeline(
  files,
  // stage 1 - migrate one file
  (file) => agent(
    (DRY_RUN
      ? 'Do NOT edit anything. Report exactly what you WOULD change in this file.\n\n'
      : 'Migrate this one file from ' + FROM + ' to ' + TO + '.\n\n') +
    'FILE: ' + file + '\n\n' + RULES_BLOCK + '\n\n' +
    'Change only this file. Preserve behaviour exactly - this is a migration, not a ' +
    'refactor and not an improvement. If a construct is not covered by the rules, or ' +
    'matches DO NOT AUTO-MIGRATE, leave it untouched and set status to needs_human with ' +
    'the reason in blockers. Partial migration with an honest blocker list is a better ' +
    'outcome than a guess.\n' +
    'changes: one line per edit, as file:line - what changed.',
    { label: file, phase: 'Migrate', schema: RESULT_SCHEMA },
  ),
  // stage 2 - independent verification, in the same tree the migration wrote to
  (res, file) => {
    const base = { file: file, changes: [], blockers: [], check: null }
    if (!res) {
      return Object.assign({}, base, { status: 'failed', summary: 'migration agent returned nothing' })
    }
    const carried = Object.assign({}, base, {
      summary: res.summary || '',
      changes: res.changes || [],
      blockers: res.blockers || [],
    })
    if (res.status !== 'migrated') {
      return Object.assign({}, carried, { status: res.status })
    }
    if (DRY_RUN) {
      return Object.assign({}, carried, { status: 'planned' })
    }
    return agent(
      'Verify this migration. You did not perform it.\n\n' +
      'FILE: ' + file + '\nCLAIMED: ' + (res.summary || '(no summary)') + '\n' +
      'FROM: ' + FROM + '  TO: ' + TO + '\n\n' + RULES_BLOCK + '\n\n' +
      'Check: (1) no leftover ' + FROM + ' usage remains in this file, (2) the rules were ' +
      'applied correctly, (3) behaviour is preserved - look specifically at conditionals, ' +
      'defaults, error paths and anything that was implicit before.' +
      (VERIFY_CMD ? ' (4) run `' + VERIFY_CMD + '` and report whether this file appears in ' +
        'the output.' : '') +
      '\nSet ok=false if anything is wrong. Set behaviour_changed=true if the change is ' +
      'correct as a migration but observably alters behaviour - that needs a human even ' +
      'though it is not a bug.',
      { label: 'verify:' + file, phase: 'Verify', schema: CHECK_SCHEMA, effort: 'high' },
    ).then((chk) => Object.assign({}, carried, {
      // A dead verifier is NOT a failed migration. Say so, do not send a human to redo
      // work that probably landed correctly.
      status: !chk ? 'unverified' : (chk.ok ? (chk.behaviour_changed ? 'needs_human' : 'migrated') : 'failed'),
      check: chk || null,
    }))
  },
)

phase('Report')

const results = migrated.filter(Boolean)
const pick = (s) => results.filter((r) => r.status === s)
const ok = pick('migrated')
const planned = pick('planned')
const human = pick('needs_human')
const failed = pick('failed')
const skipped = pick('skipped')
const unverified = pick('unverified')

log(ok.length + ' migrated, ' + planned.length + ' planned, ' + human.length + ' need a human, ' +
    failed.length + ' failed, ' + unverified.length + ' unverified, ' + skipped.length + ' skipped')

const summary = await agent(
  'Write the migration report. Plain report, not a findings audit - these are file ' +
  'outcomes with statuses, not severity-ranked defects.\n\n' +
  'MIGRATION: ' + FROM + ' -> ' + TO + '\nSCOPE: ' + SCOPE +
  (DRY_RUN ? '\nMODE: dry run, nothing was written' : '') +
  '\nFILES: ' + files.length + '\n\n' +
  'RULES APPLIED:\n' + plan.rules.map((r, i) => (i + 1) + '. ' + r).join('\n') + '\n\n' +
  'RESULTS (JSON):\n' + JSON.stringify(results, null, 1) + '\n\n' +
  'Structure: (1) one-line outcome with the counts, (2) table of files needing a human ' +
  'with the specific blocker for each, (3) table of failures with the reason, ' +
  '(4) files whose verification did not run - state clearly that these were probably ' +
  'migrated but were not checked, (5) any leftover ' + FROM + ' usage found during ' +
  'verification, (6) what to run before merging. ' +
  'List the cleanly migrated files as a count plus a collapsed list, not one row each. ' +
  'Markdown, no emoji. Be direct about what did not work - a migration report that hides ' +
  'partial failure is worse than no report.',
  { label: 'report', phase: 'Report', effort: 'high' },
)

return {
  migration: FROM + ' -> ' + TO,
  scope: SCOPE,
  dry_run: DRY_RUN,
  rules: plan.rules,
  risks: plan.risks || [],
  counts: {
    total: files.length, migrated: ok.length, planned: planned.length,
    needs_human: human.length, failed: failed.length,
    unverified: unverified.length, skipped: skipped.length,
  },
  needs_human: human,
  failed: failed,
  unverified: unverified,
  report: summary || 'Report agent returned nothing. Counts are in this object.',
}
