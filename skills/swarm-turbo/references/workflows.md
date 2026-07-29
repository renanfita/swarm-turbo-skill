# Workflows - the scripted engine

A dynamic workflow is a JavaScript script that orchestrates subagents at scale. The runtime executes it in the background; intermediate results live in script variables, so your context holds only the final answer.

Requires Claude Code v2.1.154+ and a paid plan. On Pro, enable it in `/config` under "Dynamic workflows".

**Provenance.** Everything marked **[docs]** comes from `code.claude.com/docs/en/workflows` or the `Workflow` tool schema shipped in `@anthropic-ai/claude-code`. Everything marked **[observed]** comes from the tool description the runtime ships to the model - real, but not on the documentation site, so treat it as version-specific. Verified against v2.1.220. **Do not invent DSL surface that is not in this file.**

---

## 1. When

Switch to a workflow when: more than ~15 units of work, or the same operation repeats per item, or findings must be cross-checked before reporting, or you want the orchestration saved and rerunnable. Otherwise use direct `Agent` calls - a workflow for three agents is overhead with extra steps.

---

## 2. Script skeleton

```javascript
export const meta = {
  name: 'audit-routes',
  description: 'Audit every route handler for missing auth checks',
  phases: [
    { title: 'Discover', detail: 'list route files' },
    { title: 'Audit',    detail: 'one agent per file' },
    { title: 'Verify',   detail: 'adversarial check' },
  ],
}

phase('Discover')
// A bare top-level `await agent({schema})` THROWS on validation failure and can resolve
// null on a terminal error. Guard it - inside pipeline/parallel those become null instead,
// but at the top level they end the run.
let found
try {
  found = await agent('List every .ts file under src/routes/.', {
    schema: { type: 'object', required: ['files'],
              properties: { files: { type: 'array', items: { type: 'string' } } } },
  })
} catch (e) {
  return { error: 'discovery failed: ' + (e && e.message ? e.message : String(e)) }
}
if (!found || !Array.isArray(found.files) || !found.files.length) {
  return { error: 'no files matched' }
}

const audits = await pipeline(found.files,
  file => agent(`Audit ${file} for missing authentication checks.`,
                { label: file, phase: 'Audit', schema: FINDINGS }),
  (res, file) => parallel(res.findings.map(f => () =>
      agent(`Try to refute: ${f.summary} in ${file}. Default to refuted if uncertain.`,
            { label: `verify:${file}`, phase: 'Verify', schema: VERDICT })
        .then(v => ({ ...f, file, verdict: v })))),
)

return audits.flat().filter(Boolean).filter(f => f.verdict?.real)
```

`meta` **must be the first statement** and a **pure literal** - no variables, function calls, spreads or template interpolation. `name` and `description` are required; `phases` and `whenToUse` are optional. **[docs + observed]**

Phase titles in `meta.phases` should match the strings passed to `phase()` exactly; they are matched by string identity.

---

## 3. Globals

| Global | Signature | Notes |
|---|---|---|
| `agent` | `(prompt, opts?) => Promise<any>` | Spawns one subagent. Section 4. |
| `parallel` | `(thunks: Array<() => Promise<any>>) => Promise<any[]>` | **Barrier.** Awaits all. A thunk that throws becomes `null`; the call never rejects. |
| `pipeline` | `(items, stage1, stage2, ...) => Promise<any[]>` | **No barrier between stages.** Each item flows through all stages independently. |
| `phase` | `(title: string) => void` | Starts a progress group. **One argument, no callback.** |
| `log` | `(message: string) => void` | Narrator line above the progress tree. |
| `args` | any | The `args` you passed to the `Workflow` tool, verbatim. `undefined` if omitted. |
| `budget` | `{ total, spent(), remaining() }` | Token target for the turn. `total` is `null` when none was set. |
| `workflow` | `(nameOrRef, args?) => Promise<any>` | Runs another workflow inline. **One level only.** |
| `console` | `.log/.info/.debug/.warn/.error` | Routes to the same narrator log. **[observed]** |
| `setTimeout` / `clearTimeout` | shimmed | Cleared on abort. **[observed]** |

Not available: `require`, `process`, `fs`, `child_process`, `fetch`, `eval`, `new Function`. **The script has no filesystem or shell access at all** - agents read, write and run commands; the script only coordinates. **[docs]**

### Determinism - the rule that breaks scripts

`Date.now()`, `Math.random()` and argless `new Date()` **throw**, and a static pre-check rejects the script before launch. They would break resume. **[observed, enforced]**

- Need a timestamp? Pass it in through `args`, or stamp results after the workflow returns.
- Need N independent samples? Vary the agent prompt or label by index instead of randomizing.
- `Date.parse`, `Date.UTC` and `new Date(x)` with an argument still work.

Also: scripts are **plain JavaScript, not TypeScript**. Type annotations, interfaces and generics fail to parse. Top-level `await` and top-level `return` are both allowed.

---

## 4. `agent(prompt, opts)`

| Option | Values | Meaning |
|---|---|---|
| `label` | string | Display label. Default: first 60 chars of the prompt. |
| `phase` | string | Assigns this agent to a progress group. **Pass it explicitly inside `pipeline`/`parallel`** - the global `phase()` state races otherwise. |
| `schema` | JSON Schema | Forces structured output; `agent()` returns the validated object. Validation happens at the tool layer, so the model retries on mismatch. |
| `model` | model name | Per-agent override. Default is the session model, which is usually right. |
| `effort` | `low` \| `medium` \| `high` \| `xhigh` \| `max` | Reasoning effort. `low` for mechanical stages, high tiers for verify/judge. |
| `isolation` | `'worktree'` | Fresh git worktree. **Expensive** (~200-500ms plus disk per agent). Only when agents mutate files in parallel. |
| `agentType` | subagent type name | Uses a custom subagent instead of the default workflow agent. Same registry as the `Agent` tool. Composes with `schema`. |
| `stallMs` | number | No-progress timeout, default 180000. **[observed]** |

**[observed]** Those eight are the complete set the runtime reads. There is no `tools`, `maxTurns`, `systemPrompt`, `subagent_type`, `timeout` or `retries` option - `subagent_type` is the `Agent` tool's parameter; in the DSL it is spelled `agentType`.

Without `schema`, `agent()` returns the subagent's final text as a string. The default workflow subagent is told its final text **is** the return value, so it returns raw data rather than a message to a human. When you write a prompt, keep that contract: ask for data, not a report.

---

## 5. `pipeline` vs `parallel`

**Default to `pipeline`.**

`pipeline(items, ...stages)` runs each item through every stage independently. Item A can be in stage 3 while item B is still in stage 1. Wall clock is the slowest single chain, not the sum of the slowest per stage. Every stage callback receives `(prevResult, originalItem, index)`. A stage that throws **or returns `null`** drops that item and skips its remaining stages.

`parallel(thunks)` is a **barrier**: it awaits everything before returning. Each element must be a **thunk** - `() => agent(...)`, not `agent(...)`. Passing promises is an explicit error.

A barrier is correct only when the next stage needs cross-item context from all of the previous one:

- deduplicating or merging across the full result set before expensive downstream work
- early-exit on a total count ("0 findings, skip verification entirely")
- a prompt that compares one finding against all the others

A barrier is **not** justified by "I need to flatten/map/filter first" - do that inside a pipeline stage. Nor by "the stages are conceptually separate": separate stages are exactly what `pipeline` models. If the slowest of five finders takes 3x the fastest, a barrier throws away two thirds of the fast finders' time.

Both cap at **4096 items** per call, and both share the run's single global concurrency limiter - neither adds its own.

---

## 6. Limits and errors

| Limit | Value |
|---|---|
| Concurrent agents per run | `min(16, max(2, cpu_cores - 2))` |
| Total `agent()` calls per run | 1000 |
| Items per `parallel`/`pipeline` call | 4096 **[observed]** |
| Script size | 524288 bytes **[observed]** |

| Situation | Behaviour |
|---|---|
| User skips the agent | `agent()` resolves `null` |
| Terminal API error after retries | `agent()` resolves `null` |
| Stall (no progress for `stallMs`) | Retried, up to 5 times **[observed]** |
| Throttle / 429 | One extra pass after a 45s wait **[observed]** |
| `schema` set, no valid structured output | **throws** |
| Token budget exhausted | **throws** |
| 1000-agent cap reached | **throws** |
| Inside `parallel`/`pipeline` | Per-slot throws become `null`; the call never rejects |

So: `.filter(Boolean)` after every `parallel`/`pipeline`, and wrap a bare top-level `await agent(...)` in `try` if a throw would lose the run.

Guard any `while` loop. `budget.remaining()` returns `Infinity` when no budget was set, so `while (budget.remaining() > 50000)` runs to the 1000-agent cap. Write `while (budget.total && budget.remaining() > 50_000)`, or add a hard iteration count.

---

## 7. Permissions and models

- Workflow subagents always run in `acceptEdits` and inherit your tool allowlist, **regardless of the session's permission mode**. File edits are auto-approved. **[docs]**
- Shell commands, web fetches and MCP tools outside your allowlist can still prompt mid-run. On a long run, allowlist what the agents need before starting.
- No mid-run user input. If you need sign-off between stages, run each stage as its own workflow.
- Every agent uses the session model unless the script sets `model`, or `CLAUDE_CODE_SUBAGENT_MODEL` is set - which overrides both.

---

## 8. Running, saving, resuming

Invoke through the `Workflow` tool: `script` (inline), `name` (a saved workflow), or `scriptPath` (a file you wrote). `scriptPath` takes precedence.

Every invocation persists its script under the session directory and returns the path. **To iterate, edit that file and re-invoke with the same `scriptPath`** instead of re-sending the whole script.

**Check the `error` field before treating a run as started** - a failed syntax check returns `status: "async_launched"` with `error` set and never starts.

Watch with `/workflows`: phases, agent counts, tokens, elapsed. Keys: `p` pause/resume, `x` stop, `r` restart an agent, `s` save the run as a command.

Saving puts the script in `.claude/workflows/` (project, shared) or `~/.claude/workflows/` (personal). It then runs as `/<meta.name>`. Plugin workflows are namespaced: `/my-plugin:release-audit`.

Resume, within the same session only: completed agents return cached results, **but replay follows start order**. Cached results stop at the first agent that did not finish, and everything that started after it re-runs even if it completed. Many small agents therefore preserve far more progress than a few long ones.

`args` reaches the script verbatim. Pass real JSON values - `args: ["a.ts","b.ts"]`, never a JSON-encoded string, or `args.map` throws.

---

## 9. Patterns

**Adversarial verify** - the reason to use a workflow rather than a fan-out:

```javascript
const votes = await parallel(Array.from({ length: 3 }, (_, i) => () =>
  agent(`Try to refute this claim: ${claim}. Default to refuted=true if uncertain. (pass ${i})`,
        { schema: VERDICT, effort: 'high' })))
const survives = votes.filter(Boolean).filter(v => !v.refuted).length >= 2
```

Three independent refutation attempts, majority vote. Vary the prompt by index rather than randomizing - `Math.random()` throws.

**Loop until dry** - keep searching until two rounds find nothing new:

```javascript
const key = b => b.file + ':' + b.line          // define it - there is no helper library
const seen = new Set(); const confirmed = []
let dry = 0, rounds = 0
while (rounds++ < 10 && dry < 2 && confirmed.length < 200) {
  const found = (await parallel(FINDERS.map(f => () =>
      agent(f.prompt, { phase: 'Find', schema: FINDINGS })))
    ).filter(Boolean).flatMap(r => r.findings || [])
  const fresh = found.filter(b => !seen.has(key(b)))
  if (!fresh.length) { dry++; continue }
  dry = 0; fresh.forEach(b => seen.add(key(b)))
  const judged = await parallel(fresh.map(b => () =>
    agent(`Is this real? ${b.summary}`, { phase: 'Verify', schema: VERDICT })
      .then(v => ({ b, real: v && v.real }))))
  confirmed.push(...judged.filter(Boolean).filter(v => v.real).map(v => v.b))
}
return confirmed
```

Two things this example exists to teach. Deduplicate against `seen`, **not** against `confirmed` - otherwise judge-rejected findings reappear every round and the loop never converges. And keep the hard `rounds` cap: a loop that keeps finding *new* items which all fail judgement resets `dry` forever and runs straight into the 1000-agent cap, which throws.

**Per-file edits with independent verification**:

```javascript
await pipeline(files,
  f => agent(`Migrate ${f} from styled-components to Tailwind. Return a one-line summary.`,
             { label: f, schema: RESULT }),
  (res, f) => !res || res.status !== 'migrated'
    ? { file: f, status: res ? res.status : 'failed' }
    : agent(`Verify the migration of ${f} preserves behaviour and leaves no styled-components usage.`,
            { label: `verify:${f}`, schema: VERDICT })
        .then(v => ({ file: f, status: !v ? 'unverified' : (v.ok ? 'migrated' : 'failed') })))
```

**No `isolation: 'worktree'` here, and that is deliberate.** `pipeline` already gives one agent per file and the files are disjoint, so there is nothing to contend over. A worktree would put the edit somewhere the *verifier* - a separate agent, running in the real tree - cannot see, so every successful migration would verify as failed and the results would be stranded in a checkout nobody merges.

Reach for `isolation: 'worktree'` only when several agents genuinely write the **same** files, and when you do, keep the check inside the same agent call and have the script report the worktree paths.

**Cheap fan-out, expensive judgement**:

```javascript
const scans = await pipeline(files,
  f => agent(`Extract every SQL query in ${f} with its line number.`,
             { label: f, model: 'haiku', effort: 'low', schema: QUERIES }))
const risky = scans.filter(Boolean).flatMap(s => s.queries).filter(q => q.interpolated)
const verdicts = await parallel(risky.map(q => () =>
  agent(`Is this injectable? ${q.file}:${q.line} ${q.text}`,
        { model: 'opus', effort: 'xhigh', schema: VERDICT })))
```

---

## 10. Checklist before invoking

- [ ] `meta` is the first statement and a pure literal
- [ ] No `Date.now()`, `Math.random()`, argless `new Date()`
- [ ] Plain JavaScript - no type annotations
- [ ] `parallel` receives thunks, not promises
- [ ] `.filter(Boolean)` after every `parallel`/`pipeline`
- [ ] `phase` passed explicitly in `opts` inside `pipeline`/`parallel` stages
- [ ] Every `while` loop has a hard iteration cap
- [ ] `schema` on any stage whose output is consumed by code
- [ ] Cheap model on the fan-out, strong model on verify and synthesis
- [ ] `isolation: 'worktree'` only where agents write
- [ ] The `error` field is checked in the tool result
