# Execution patterns

Modes, rosters, wave handoff, and failure handling. Single owner of "how the work is shaped".

---

## 1. Mode selection

| Mode | Trigger | Engine | Shape |
|---|---|---|---|
| `SOLO` | one unit of work, result needed now | `Agent`, `run_in_background: false` | One specialist. |
| `FAN` | 2-15 independent units, one round | `Agent`, all calls in one message | Parallel specialists, one synthesis. |
| `WAVE` | later work depends on earlier results | `Agent`, sequential waves | Recon -> analysis -> validation. |
| `MESH` | agents must react to each other | `Agent` + `SendMessage` | Round 1 independent, round 2 cross-review. |
| `SCRIPT` | >15 units, per-item repetition, or required verification | `Workflow` | The script holds the loop. |
| `ADAPTIVE` | scope unknown | `Explore` first, then re-decide | Never guess a roster blind. |

The old habit of hand-rolling twelve `Agent` calls in a loop is now `SCRIPT`. See `workflows.md`.

---

## 2. SOLO

One agent, foreground, no orchestration ceremony.

```
Agent({
  description: "Review auth middleware",
  prompt: "<self-contained brief>",
  subagent_type: "security-scanning:security-auditor",
  run_in_background: false
})
```

Use it. Most requests that *sound* like a swarm are a SOLO plus a verification pass. A swarm that produces the same answer as one agent, slower and for ten times the tokens, is a failure even if every agent succeeded.

---

## 3. FAN - the default swarm

All `Agent` calls in **one message**. Separate messages serialize.

```
message {
  Agent({description:"Map the module",   prompt:"...", subagent_type:"Explore"})
  Agent({description:"Security review",  prompt:"...", subagent_type:"security-scanning:security-auditor", model:"opus"})
  Agent({description:"Backend design",   prompt:"...", subagent_type:"backend-architect"})
  Agent({description:"Data layer",       prompt:"...", subagent_type:"database-optimizer"})
  Agent({description:"Test coverage",    prompt:"...", subagent_type:"pr-test-analyzer"})
}
```

Scope discipline: every prompt names what its siblings cover in `EXCLUDE`. Two agents reading the same file is paid-for redundancy - acceptable for verification, wasteful for discovery.

Roster ceiling: **8 independent findings streams**. This is a synthesis-quality heuristic, not a platform limit - the platform allows 20 concurrent (`CLAUDE_CODE_MAX_CONCURRENT_SUBAGENTS`). Past 8, deduplication and correlation degrade faster than coverage improves. If you need more than 8, that is the signal to switch to `SCRIPT`, where the merge is a scripted stage instead of a context-window exercise.

### Ready-made rosters

| Roster | Agents |
|---|---|
| **Full-stack audit** | `Explore` (map), `security-auditor` (opus), `backend-architect`, `frontend-developer`, `typescript-pro`, `database-optimizer`, `performance-engineer`, `code-reviewer` (scoped) |
| **Security deep dive** | `security-auditor` (opus), `backend-security-coder`, `frontend-security-coder`, `mobile-security-coder`, `threat-modeling-expert`, `Explore` (attack-surface map) |
| **Debug investigation** | `Explore` (locate), `debugger`, `error-detective`, the language specialist for the file, one `general-purpose` running the repro |
| **Production incident** | `incident-responder`, `devops-troubleshooter`, `error-detective`, `observability-engineer` |
| **Performance** | `performance-engineer`, `database-optimizer`, `observability-engineer`, `frontend-developer` |
| **Data layer** | `database-architect`, `database-optimizer`, `sql-pro`, `database-admin` |
| **Data / ML pipeline** | `data-engineer`, `ml-engineer`, `mlops-engineer`, `data-scientist` |
| **PR review** | `code-reviewer` (scoped), `silent-failure-hunter`, `type-design-analyzer`, `pr-test-analyzer`, `comment-analyzer`, `code-simplifier` |
| **Architecture** | `architect-review` (opus), `backend-architect`, `code-architect`, `legacy-modernizer` |
| **Infrastructure** | `kubernetes-architect`, `terraform-specialist`, `cloud-architect`, `network-engineer`, `deployment-engineer` |
| **Mobile** | `mobile-developer`, `ios-developer`, `flutter-expert`, `mobile-security-coder` |
| **Frontend / UX** | `frontend-developer`, `typescript-pro`, `design-system-architect`, `accessibility-expert`, `frontend-security-coder` |
| **AI system** | `ai-engineer`, `prompt-engineer`, `vector-database-engineer` |
| **Binary / firmware** | `reverse-engineer`, `malware-analyst`, `firmware-analyst` |
| **Docs** | `docs-architect`, `api-documenter`, `reference-builder`, `mermaid-expert` |

Every one of these is verified against `agents.md`. Substitute `general-purpose` + persona for anything Phase 0 does not return this session.

Watch the model bill on these: `security-auditor`, `architect-review`, `kubernetes-architect`, `terraform-specialist`, `typescript-pro`, `reverse-engineer` and most language specialists default to **opus**. A roster of eight impressive-sounding specialists is an all-opus wave nobody chose. Override `model: "sonnet"` on the fan-out unless the agent's judgement is the point.

---

## 4. WAVE - staged execution

Use when wave N+1 needs wave N's output to be scoped correctly.

```
WAVE 0  RECON       swarm-turbo-recon (haiku), Explore
        -> structure, entry points, hot files, domain confirmation

WAVE 1  ANALYSIS    specialists, scoped by wave 0's map
        -> findings, each cited

WAVE 2  VERIFY      swarm-turbo-verifier x N, adversarial
        -> CONFIRMED / PLAUSIBLE / refuted

WAVE 3  SYNTHESIS   swarm-turbo-synthesizer (opus)
        -> one ranked report
```

Wave handoff template - pass a **map**, not a transcript:

```
CONTEXT FROM WAVE 0
Structure:   <10 lines max, directories and their role>
Entry points: <file:line list>
Hot files:   <files by change frequency or size, max 10>
Confirmed domains: <list>

YOUR SCOPE (narrowed by the above)
Files:   <explicit list or glob>
Focus:   <what wave 0 found that makes this worth your time>
Ignore:  <what wave 0 ruled out>
```

Waves cost latency: wave N+1 cannot start until wave N finishes. Only stage when there is a real dependency. Three waves of four agents is slower than one wave of eight plus a verify pass, and usually no better.

---

## 5. MESH - cross-review with `SendMessage`

For contested judgement calls, where an independent second opinion is worth more than a second scan.

Round 1: agents run independently, each launched with a `name`.

```
Agent({description:"Security pass", prompt:"...", name:"sec",  subagent_type:"security-scanning:security-auditor"})
Agent({description:"Perf pass",     prompt:"...", name:"perf", subagent_type:"performance-engineer"})
```

Round 2: send each agent its counterpart's findings **through `SendMessage`**, which resumes it with its own context intact.

```
SendMessage({ to: "sec",
  message: "The performance agent proposes: <finding>. Does it weaken any control you found?
            Answer AGREE / CONFLICT / NEUTRAL with one sentence of evidence, citing file:line." })
```

This is the correct primitive. Pasting round-1 findings into a fresh agent throws away the context that made round 1 good, and pays for it twice.

Caveats, verified: a completed agent auto-resumes on `SendMessage`; an agent **you** stopped from `/tasks` will not, and returns a refusal. `Explore` and `Plan` return no agent id and cannot be messaged - use `general-purpose` for any agent you intend to resume. If a name has been reused, address by agent id.

---

## 6. SCRIPT - hand off to `Workflow`

Switch when any of these is true:

- more than ~15 units of work
- the same operation repeats per file, per endpoint, per question
- findings must be adversarially verified before they are reported
- agents will edit files in parallel and need `isolation: 'worktree'`
- you want the orchestration saved and rerunnable

A workflow keeps intermediate results in script variables instead of your context window, so the run can be far larger than a conversation. Verified DSL, limits, error semantics and complete scripts: `workflows.md`.

---

## 7. ADAPTIVE

When scope is genuinely unknown, do not staff a roster from a guess.

```
1. Agent({description:"Map the codebase", subagent_type:"Explore",
          run_in_background:false,          // its result gates every later decision
          prompt:"very thorough: structure, languages, entry points, config files,
                  test layout, anything touching auth/payments/uploads"})
2. Re-run routing (routing.md) with the returned evidence.
3. Count units. Choose the engine from the table in section 1.
4. Propose. Then dispatch.
```

One cheap `Explore` beats a mis-staffed eight-agent wave every time.

---

## 8. Failure handling

There is **no per-agent timeout setting** on the `Agent` tool. Anything claiming `timeoutPerAgent` is fiction. What actually exists:

| Situation | Reality | Response |
|---|---|---|
| Agent returns nothing usable | Happens | Record a coverage gap. **A silent agent is not a clean result** - never let "found nothing" and "never ran" collapse into the same line. Do not silently re-run. |
| Agent runs long | Background is the default; you are notified on completion | Continue other work. The user can inspect with `/tasks`. |
| Agent is stuck | No automatic kill | `TaskStop({task_id})`, then decide whether the scope was too big |
| Concurrent limit reached | Spawn fails: `Concurrent subagent limit reached`, with an instruction not to retry | Queue the rest into a second wave. Do not retry immediately. |
| Session spawn cap reached | `Subagent spawn limit reached` (default 200) | Finish the remaining work directly, or start a fresh session |
| Nesting limit reached | The `Agent` tool is withheld from the subagent | Only the top level fans out. Design for two layers, not five. |
| Agent contradicts another | Expected | `synthesis.md` conflict rules. Never average two answers. |
| Agent reports a secret's value | Prompt failure | Redact before it reaches the report; fix the prompt template |

Inside a `Workflow` the semantics are different and precise: `agent()` returns `null` when the user skips it or it dies on a terminal API error, and **throws** on schema-validation failure, budget exhaustion, or the 1000-agent cap. `parallel()` and `pipeline()` convert per-slot throws to `null` and never reject. So `.filter(Boolean)` everywhere, and a bare top-level `await agent(...)` needs a `try`.

Partial results are results. A swarm where six of eight agents returned is a report with a stated coverage gap, not a failure.

---

## 9. Cost

| Decision | Effect |
|---|---|
| Route fan-out to `sonnet`/`haiku`, keep `opus` for verify and synthesis | Largest single saving |
| Give every agent a hard item cap | Prevents 200-line dumps that cost more to merge than to produce |
| Non-overlapping scopes | Removes duplicated reading |
| `isolation: "worktree"` only when agents write | 200-500ms plus disk per agent otherwise |
| Run one directory before the whole repo | The honest way to price a large run |
| `workflowSizeGuideline` in settings | `small` <5 agents, `medium` <15 (default), `large` <50 |

A run that schedules more than 25 agents, or projects past 1.5M tokens, raises a `Large workflow` warning in the task panel. That warning is advisory - it does not stop anything. Treat it as a prompt to check that the scope is what you meant.

---

## 10. Progress reporting

Use `TodoWrite` for **waves**, not agents. Subagents cannot write to the parent's todo list, so per-agent progress bars are not a thing that exists.

```
- [x] Wave 0: recon (2 agents)
- [~] Wave 1: analysis (6 agents, 4 returned)
- [ ] Wave 2: verification
- [ ] Wave 3: synthesis
```

While a wave is running, report what returned and what is outstanding. Do not claim a background agent's result before its completion notification arrives.
