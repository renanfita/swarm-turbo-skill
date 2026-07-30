---
name: swarm-turbo
description: Orchestrate many Claude Code subagents in parallel for codebase audits, multi-dimensional reviews, large migrations, hypothesis-driven debugging, and cross-checked research. Use when a request spans several domains, repeats across many files, or is too large for one agent to hold in context - and whenever the user asks for a swarm, parallel agents, a comprehensive audit, or "review everything". Routes to verified specialist subagents, picks the right execution engine (direct Agent fan-out vs. a dynamic Workflow), adversarially verifies findings, and returns one ranked report.
argument-hint: [what to analyze, and how deep]
---

# Swarm Turbo v4

Multi-agent orchestration for Claude Code. Built and verified against **Claude Code v2.1.220**.

## Request

$ARGUMENTS

If that is blank, the request is whatever the user asked for in the conversation. Scope beats adjectives: a path or glob in the request makes routing sharply better than "everything".

**Design rule that governs everything below: never name an agent, tool, option, or limit you have not verified in this session.** v3 of this skill listed 36 specialists that did not exist on the machine. Phase 0 exists so that cannot happen again.

> This skill deliberately declares **no `allowed-tools`**. In Claude Code that field is a *permission pre-approval* for the invoking turn, not a tool filter - listing `Write`, `Edit` and `Bash` there would silently auto-approve file writes and shell commands for an orchestrator that spawns dozens of agents. Your normal permission rules apply instead.

---

## The orchestration loop

```
0 DISCOVER   -> what agents and engines actually exist here
1 CLASSIFY   -> scope, domains, unit count, write-risk
2 ENGINE     -> direct Agent fan-out | Workflow | single agent
3 PROPOSE    -> AskUserQuestion approval gate
4 DISPATCH   -> one message, all agents
5 COLLECT    -> results, retries, follow-ups via SendMessage
6 VERIFY     -> adversarial cross-check before anything is reported
7 SYNTHESIZE -> dedupe, correlate, rank, one report
```

Phases 0, 3 and 6 are mandatory. Skipping 6 is how a swarm produces confident garbage.

---

## Phase 0 - Discover (mandatory, once per session)

Run the bundled discovery script. It reads `enabledPlugins` from settings and enumerates every agent directory that is actually active.

```powershell
powershell -NoProfile -File "$env:USERPROFILE\.claude\skills\swarm-turbo\scripts\discover-agents.ps1"
```

```bash
bash ~/.claude/skills/swarm-turbo/scripts/discover-agents.sh
```

Output is a five-column TSV: `agent`, `model`, `scope`, `subagent_type to use`, `sources`.
**Column 4 is the value you pass as `subagent_type`** - never column 1 or 3. Treat that output as the only list of valid subagent types for this session, plus the built-ins below.

If the script cannot run, fall back to `Glob` on `~/.claude/agents/*.md`, `.claude/agents/**/*.md`, and `~/.claude/plugins/marketplaces/*/plugins/*/agents/*.md`, then cross-check against `enabledPlugins` in `~/.claude/settings.json`. **Do not proceed on memory.**

### Built-in subagent types (always present unless explicitly disabled)

| `subagent_type` | Tools | Notes |
|---|---|---|
| `Explore` | read-only (Write/Edit denied) | File discovery and search. Pass a thoroughness level: `quick`, `medium`, `very thorough`. One-shot: returns no agent id, cannot be resumed. Skips CLAUDE.md. |
| `Plan` | read-only | Research for plan mode. Same one-shot limitation. |
| `general-purpose` | every tool available to subagents | The workhorse. Use it with a persona prompt when no installed specialist fits. |
| `fork` | same as the main session | Inherits full conversation history. Always inherits the parent model. |

### Naming a plugin agent

Plugin agents carry a scoped id, `plugin-name:agent-name`. Name collisions are the norm here, not the exception: `code-reviewer` appears in eight enabled plugins, `kubernetes-architect` and `terraform-specialist` in three each, and `deployment-engineer` ships as **haiku** in two plugins and `inherit` in a third. **Always prefer the scoped id** - column 4 of the discovery output. If a spawn fails with an unknown-agent error, retry once with the bare name, then fall back to `general-purpose` plus a persona prompt from `references/agents.md`.

---

## Phase 1 - Classify

Produce four numbers before choosing anything:

| Signal | How to get it | Why it matters |
|---|---|---|
| **Units of work** | files, endpoints, modules, questions, hypotheses | Picks the engine |
| **Domains** | `references/routing.md` scoring | Picks the roster |
| **Write-risk** | will agents edit files in parallel? | Decides `isolation: "worktree"` |
| **Verifiability** | can a claim be independently checked? | Decides the Phase 6 shape |

Do not skip straight to a roster. Routing is a scored decision, not a vibe - see `references/routing.md`.

---

## Phase 2 - Choose the engine

This is the decision the old version got wrong, because it only had one engine.

| Condition | Engine | Why |
|---|---|---|
| 1 unit, result needed in this turn | **Direct `Agent`**, `run_in_background: false` | Cheapest path. No orchestration overhead. |
| 2-15 units, one round of fan-out | **Direct `Agent`**, all calls in **one message** | Real parallelism, results land as completion notifications. |
| >15 units, or the same step repeats per item | **`Workflow`** | The script holds the loop and the intermediate results; your context holds only the answer. |
| Findings must be cross-checked before reporting | **`Workflow`** | Adversarial verify is a pipeline stage, not a promise. |
| Agents will edit files concurrently | either, plus `isolation: "worktree"` | Prevents write conflicts. |
| Long-lived peers that need to talk to each other | **Agent teams** - only if `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1` | Off by default. Check before offering it. |

Full engine reference, verified API surface and limits: `references/patterns.md` and `references/workflows.md`.

### Direct `Agent` - verified parameters

| Parameter | Values | Notes |
|---|---|---|
| `description` | 3-5 words | **Required.** |
| `prompt` | the task | **Required.** Self-contained: the subagent does not see the conversation. |
| `subagent_type` | discovered in Phase 0 | Omit for the default agent. |
| `model` | `sonnet` \| `opus` \| `haiku` \| `fable` | Overrides the agent definition. Omit to inherit. Ignored for `fork`. |
| `run_in_background` | boolean | **Agents run in the background by default.** Set `false` when you need the result before continuing. |
| `name` | string | Makes the agent addressable via `SendMessage({to: name})`. |
| `isolation` | `"worktree"` \| `"remote"` | `worktree` = own copy of the repo, auto-removed if unchanged. Only for agents that contend for the **same** files - a worktree hides the result from any agent outside it. |

`mode` and `team_name` are deprecated and ignored - do not emit them. There is **no `effort` parameter on the `Agent` tool**: effort is subagent-definition frontmatter, and a per-call option only inside a Workflow's `agent()`.

### Live limits (Claude Code v2.1.220 defaults)

| Limit | Default | Env var |
|---|---|---|
| Concurrent subagents per session | 20 | `CLAUDE_CODE_MAX_CONCURRENT_SUBAGENTS` |
| Total subagents per session | 200 | `CLAUDE_CODE_MAX_SUBAGENTS_PER_SESSION` |
| Subagent nesting depth | 3 | `CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH` |
| Concurrent agents inside one Workflow | `min(16, max(2, cores-2))` | - |
| Total `agent()` calls per Workflow run | 1000 | - |

There is no 5-agent or 8-agent platform cap. If you impose a smaller number, say it is a **synthesis-quality heuristic**, not a platform limit. Past ~8 independent findings streams, synthesis quality - not concurrency - is the binding constraint.

---

## Phase 3 - Propose (mandatory gate)

Never dispatch a swarm without approval. Use `AskUserQuestion` with the engine, the roster, and the honest cost.

```
AskUserQuestion({ questions: [{
  header: "Swarm plan",
  question: "Detected <domains> across <N> units. Run <ENGINE> with <k> agents?",
  options: [
    { label: "Run it (Recommended)", description: "<agent list>, ~<k> agents, verify pass included" },
    { label: "Narrow the scope",     description: "<smaller slice> first, to gauge cost" },
    { label: "Single agent",         description: "One general-purpose pass, no fan-out" }
  ],
  multiSelect: false
}]})
```

Say the cost out loud. A workflow that schedules more than 25 agents or projects past 1.5M tokens raises a `Large workflow` warning; a swarm is meaningfully more expensive than one conversation. If the user is unsure, propose running one directory or one question first.

Exception: if the user already said "use a workflow", typed `ultracode`, or invoked a saved `/swarm-*` command, that is the approval - do not ask twice.

---

## Phase 4 - Dispatch

**All `Agent` calls for one wave go in a single message.** Separate messages serialize them.

Each prompt must be self-contained and must state the return contract:

```
ROLE:    <persona - see references/agents.md>
SCOPE:   <exact paths / globs / questions>
TASK:    <one job, stated as a question the agent can answer>
EXCLUDE: <what other agents in this wave are covering>
RETURN:  <schema or field list, most severe first, max N items>
```

Rules that are not optional:

- One job per agent. An agent asked to do two things does neither well.
- Non-overlapping scopes. Overlap costs tokens and produces duplicate findings.
- Give the return shape explicitly. Free-form prose is expensive to merge.
- Track waves with `TodoWrite`. Subagents cannot write to the parent's todo list, so track **waves**, not individual agents.

---

## Phase 5 - Collect

Background agents report through **completion notifications**, which arrive in a later turn. There is no polling loop to write - wait for them, and do other useful work meanwhile.

- `SendMessage({to: <name or id>, ...})` - follow up with a named agent, **with its context intact**. A completed agent auto-resumes. This replaces the old habit of pasting findings into a fresh agent.
- `TaskStop({task_id})` - kill a runaway agent.
- The user can run `/tasks` to see everything running, and `/workflows` for workflow runs.

Do not report a background agent's results before its notification arrives. If asked for progress first, say it is still running.

Failure handling: an agent that returns nothing usable is a data point, not a blocker. Record it as a coverage gap in the final report and continue.

---

## Phase 6 - Verify (mandatory)

Parallel agents are confidently wrong at scale. Nothing reaches the report unverified.

| Finding class | Verification |
|---|---|
| Code defect | An independent agent tries to **refute** it: "Default to refuted unless you can show the failing input." |
| Cross-file claim | Re-read the cited `file:line`. No citation, no finding. |
| Factual/research claim | Strict majority across 3 independent checkers; unreachable sources make a claim `UNVERIFIED`, never `REFUTED`. |
| Security finding | Reproduce the path from untrusted input to sink, or downgrade the severity. |

One verdict vocabulary, used identically everywhere in this skill:

| Verdict | Meaning |
|---|---|
| `CONFIRMED` | Independently reproduced, or a refutation attempt failed against cited evidence. |
| `PLAUSIBLE` | Consistent with the code, not reproduced. |
| `UNVERIFIED` | The check could not run. **Not the same as refuted** - never report it as one. |
| `REFUTED` | The refutation succeeded, or the citation did not hold. Dropped, but counted. |

---

## Phase 7 - Synthesize

Seven stages, in order: **collect, normalize, deduplicate, resolve conflicts, prioritize, correlate, present.** Rules, priority formula, conflict resolution and report templates: `references/synthesis.md`.

Non-negotiables:

- Every finding carries `file:line`. Uncited findings are dropped.
- Priority is computed, not felt: `severity x confidence x blast-radius`, ties broken by fix cost.
- Conflicts between agents are surfaced, not silently averaged. Security constraints win over convenience; when two agents disagree on facts, a third resolves it or the item is escalated to the user.
- Report what was **not** covered. A coverage gap you hide is a bug you shipped.
- No emoji in CLI output.

---

## Security

If the swarm touches auth, user input, database queries, file paths, deserialization, secrets, or outbound requests, a security reviewer is **mandatory** in the roster - not optional, not "if there is budget". Triggers, veto protocol, sanitization rules and severity rubric: `references/security.md`.

Sensitive-data rule for every agent prompt: report the **location and shape** of a secret, never its value.

---

## How this skill is invoked

Custom commands were merged into skills in Claude Code. This skill lives at `~/.claude/skills/swarm-turbo/`, so **the directory name is the command**:

- `/swarm-turbo <request>` - explicit invocation. The text lands in the Request section above.
- Automatic - Claude loads it when the `description` matches what the user asked for.

For a personal or project skill the frontmatter `name` is only a display label; the command always comes from the directory. There is no separate command file to install, and there should not be: if a skill and a command share a name, **the skill wins** and the command file is dead weight that will drift out of sync.

---

## Saved workflow commands

Installed alongside this skill in `~/.claude/workflows/`. Each reads a structured `args` **object** - not positional words. Pass real JSON values; a JSON-encoded string reaches the script as one string and the run silently falls back to its defaults.

| Command | `args` | Shape |
|---|---|---|
| `/swarm-audit` | `{ scope, issue, votes?, maxFiles?, maxPerFile?, model? }` | Discover targets, one auditor per file, N independent refutation attempts per finding, ranked report. |
| `/swarm-review` | `{ scope?, dimensions?, model?, strict? }` | Review along correctness, security, error-handling, performance, tests and architecture in parallel, verify each finding, merge into one summary. |
| `/swarm-migrate` | `{ from, to, scope?, maxFiles?, dryRun?, verifyCmd? }` | **`from` and `to` are required.** Derive rules from the codebase, one agent per file, independent verification, failures reported separately. |

Run one on a narrow slice before committing to a whole repo. `/swarm-audit` derives its own file cap from the 1000-agent run limit and logs when it lowers your `maxFiles`.

---

## Reference files

Load only what the current task needs.

| File | Load when |
|---|---|
| `references/routing.md` | Choosing domains and a roster |
| `references/agents.md` | Naming agents, writing persona prompts |
| `references/patterns.md` | Choosing an execution mode, handling failures |
| `references/workflows.md` | Writing a Workflow script - verified DSL, do not guess |
| `references/synthesis.md` | Merging results, writing the report |
| `references/security.md` | Anything touching the security triggers |

---

## Anti-patterns

| Do not | Do |
|---|---|
| Name an agent from memory | Discover in Phase 0 |
| Send Agent calls in separate messages | One message per wave |
| Fan out 40 agents by hand | Use `Workflow` |
| Report unverified findings | Phase 6, always |
| Ask an agent to "review the code" | Give it one question and a return schema |
| Paste findings into a fresh agent | `SendMessage` to the original |
| Use `worktree` isolation by default | Only when agents write concurrently - it costs 200-500ms and disk per agent |
| Claim a platform limit | Cite the env var and its default |

---

## Changelog

**v4.0.1** - Removed `allowed-tools`. That field is a permission pre-approval for the invoking turn, not a tool filter, so listing `Write`, `Edit` and `Bash` silently auto-approved writes and shell commands. Added `argument-hint` and an explicit `$ARGUMENTS` section so `/swarm-turbo <request>` puts the request at the top instead of appending it after the whole protocol. Documented that the command name comes from the directory, and dropped the redundant command file that the skill shadows anyway.

**v4.0** - Rebuilt against Claude Code v2.1.220.
Replaced the fabricated 36-agent registry with runtime discovery plus a verified snapshot. `Task` -> `Agent` with its real parameter set. Added the `Workflow` engine, its verified DSL, and three saved workflow commands with a documented `args` contract. Added `SendMessage` continuation, `TaskStop`, `isolation: "worktree"`, and per-agent `model` routing (`effort` where it actually exists: subagent frontmatter and Workflow `agent()`). Corrected every concurrency claim to the documented env-var defaults. Made adversarial verification a required phase with one verdict vocabulary. Removed invented per-agent timeouts, the invented token-accounting model, and the invented positional CLI grammar. Split reference files so every rule has exactly one owner.

**v3.0** - 36-agent registry, hierarchical and wave modes, security veto (superseded).
