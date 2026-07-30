# Swarm Turbo

Multi-agent orchestration for Claude Code. Routes a request to the right specialist subagents, picks the right execution engine, adversarially verifies every finding, and returns one ranked report.

Built and verified against **Claude Code v2.1.220**.

```
0 DISCOVER   -> what agents and engines actually exist here
1 CLASSIFY   -> scope, domains, unit count, write-risk
2 ENGINE     -> direct Agent fan-out | Workflow | single agent
3 PROPOSE    -> approval gate
4 DISPATCH   -> one message, all agents
5 COLLECT    -> results, retries, follow-ups via SendMessage
6 VERIFY     -> adversarial cross-check before anything is reported
7 SYNTHESIZE -> dedupe, correlate, rank, one report
```

---

## Why v4 is a rebuild, not an update

v3 shipped a registry of 36 named specialists. **None of them existed** on the machine it was written for. `sast-analyst`, `api-security-expert`, `debug-strategist`, `cross-platform-architect` - invented. Every roster in the skill pointed at agents that could not be spawned.

That is the class of bug this version is built to make impossible:

| v3 claimed | Reality in v2.1.220 |
|---|---|
| 36 named specialist agents | None of those names existed; the real roster comes from whichever plugins are enabled |
| `Task` tool | Renamed to `Agent`, with a **required** `description` parameter absent from every v3 example |
| Max 8 parallel agents ("context overflow") | 20 concurrent, 200 per session, nesting depth 3 - all env-var configurable. Subagents have isolated contexts, so the stated reason was also wrong |
| Per-agent timeouts (`timeoutPerAgent: 120000`) | No such setting exists |
| Hand-rolled wave orchestration | The `Workflow` engine runs hundreds of agents from a script; v3 did not know it existed |
| Findings pasted into a fresh agent | `SendMessage` resumes the original agent with its context intact |
| A 6000-token budget model | Fabricated arithmetic that did not even balance |
| OWASP Top 10:2021 | Superseded by Top 10:2025 |

**Design rule now: never name an agent, tool, option or limit that has not been verified in the current session.** Phase 0 is mandatory and non-negotiable.

---

## Install

Requires Claude Code v2.1.154+ for workflows, v2.1.220 recommended.

```bash
git clone https://github.com/renanfita/swarm-turbo-skill.git
cd swarm-turbo-skill

# skill
mkdir -p ~/.claude/skills/swarm-turbo
cp -r skills/swarm-turbo/* ~/.claude/skills/swarm-turbo/

# support subagents
mkdir -p ~/.claude/agents && cp agents/*.md ~/.claude/agents/

# saved workflow commands
mkdir -p ~/.claude/workflows && cp workflows/*.js ~/.claude/workflows/
```

Full instructions, including the plugin path and Windows commands: [INSTALL.md](INSTALL.md).

## Invoking it

Custom commands were merged into skills in Claude Code, so **the skill directory name is the command**. There is no command file to install.

```
/swarm-turbo security audit of server/api
/swarm-turbo why is the checkout endpoint slow
/swarm-turbo review everything that changed on this branch
```

Claude also loads it on its own when the request matches the `description` - a multi-domain review, a sweep across many files, an explicit ask for a swarm.

The skill deliberately declares **no `allowed-tools`**. In Claude Code that field is a *permission pre-approval for the invoking turn*, not a tool filter, so listing `Write`, `Edit` and `Bash` there would silently auto-approve file writes and shell commands for something that spawns dozens of agents. Your normal permission rules apply instead.

---

## Phase 0 - the part that makes it work

```bash
# Windows
powershell -NoProfile -File ~/.claude/skills/swarm-turbo/scripts/discover-agents.ps1
# macOS / Linux
bash ~/.claude/skills/swarm-turbo/scripts/discover-agents.sh
```

Both scripts read `enabledPlugins` from your settings files and enumerate every agent directory Claude Code actually loads, in precedence order - project, user, then enabled plugins. Agents belonging to **disabled** plugins are excluded, because they are not valid `subagent_type` values even though the files sit on disk.

Output is a five-column TSV. **Column 4 is the value to pass as `subagent_type`.**

```
# agent          model   scope   subagent_type to use                  sources
security-auditor opus    plugin  security-scanning:security-auditor    security-scanning
code-reviewer    sonnet  plugin  feature-dev:code-reviewer             feature-dev
...
# 89 distinct agents across 138 addressable ids (0 project, 3 user, 135 plugin)
# ambiguous names - ALWAYS use the scoped id for these:
#   code-reviewer -> comprehensive-review:code-reviewer, feature-dev:code-reviewer, ...
```

Name collisions are the norm, not the exception. `code-reviewer` can appear in eight plugins with different bodies **and different models**; `deployment-engineer` ships as haiku in two plugins and `inherit` in a third. Always address plugin agents by scoped id.

`-Json` on the PowerShell variant emits the same data as JSON.

---

## Engines

The decision v3 could not make, because it only had one engine.

| Condition | Engine |
|---|---|
| 1 unit of work, result needed now | Direct `Agent`, `run_in_background: false` |
| 2-15 units, one round of fan-out | Direct `Agent`, **all calls in one message** |
| >15 units, or the same step repeats per item | `Workflow` |
| Findings must be cross-checked before reporting | `Workflow` |
| Agents will edit the **same** files concurrently | either, plus `isolation: "worktree"` |
| Long-lived peers that need to talk to each other | Agent teams - only with `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1` |

### Verified limits

| Limit | Default | Control |
|---|---|---|
| Concurrent subagents per session | 20 | `CLAUDE_CODE_MAX_CONCURRENT_SUBAGENTS` |
| Total subagents per session | 200 | `CLAUDE_CODE_MAX_SUBAGENTS_PER_SESSION` |
| Subagent nesting depth | 3 | `CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH` |
| Concurrent agents inside one Workflow | `min(16, max(2, cores-2))` | - |
| Total `agent()` calls per Workflow run | 1000 | - |
| Items per `parallel()` / `pipeline()` call | 4096 | - |

There is no 5-agent or 8-agent platform cap. The skill keeps a soft ceiling of 8 independent findings streams and labels it honestly as a **synthesis-quality heuristic** - past that, deduplication and correlation degrade faster than coverage improves, which is the signal to switch to `Workflow`.

---

## Saved workflow commands

Three workflows install as slash commands. Each reads a structured `args` **object** - not positional words.

| Command | `args` | Shape |
|---|---|---|
| `/swarm-audit` | `{ scope, issue, votes?, maxFiles?, maxPerFile?, model? }` | One auditor per file, N independent refutation attempts per finding, ranked report |
| `/swarm-review` | `{ scope?, dimensions?, model?, strict? }` | Correctness, security, error-handling, performance, tests and architecture in parallel; every finding verified; one merged summary |
| `/swarm-migrate` | `{ from, to, scope?, maxFiles?, dryRun?, verifyCmd? }` | Rules derived from your codebase, one agent per file, independent verification, failures reported separately |

```
> Run /swarm-audit with args { scope: "src/routes/**/*.ts", issue: "missing authentication checks", votes: 3 }
```

`/swarm-audit` derives its own file cap from the 1000-agent run limit and logs when it lowers your `maxFiles` - rather than dying two thirds of the way through and still reporting full coverage.

---

## What ships

```
skills/swarm-turbo/
  SKILL.md                    the orchestration loop, verified Agent API, live limits
  references/
    agents.md                 built-ins, verified roster snapshot, gap map, persona prompts
    routing.md                keyword/file/directory scoring, thresholds, mandatory security triggers
    patterns.md               SOLO / FAN / WAVE / MESH / SCRIPT / ADAPTIVE, rosters, failure handling
    workflows.md              the Workflow DSL - verified surface, with provenance marked
    synthesis.md              7 merge stages, conflict rules, priority formula, report templates
    security.md               triggers, authority, severity rubric, OWASP Top 10:2025, swarm safety
  scripts/
    discover-agents.ps1       Phase 0, Windows
    discover-agents.sh        Phase 0, POSIX
agents/
  swarm-turbo-recon.md        haiku  - cheap structural reconnaissance
  swarm-turbo-verifier.md     sonnet - adversarial verification, defaults to refuted
  swarm-turbo-synthesizer.md  opus   - dedupe, correlate, rank, cite
workflows/
  swarm-audit.js  swarm-review.js  swarm-migrate.js
```

No `commands/` directory: the skill directory name already provides `/swarm-turbo`, and where a skill and a command share a name the skill wins - so a command file would be dead weight that drifts out of sync.

Every rule has exactly **one owner**. In v3, routing lived in three files, security triggers in two, error handling in two, and agent prompts in two - with the copies disagreeing.

---

## The Workflow DSL

`references/workflows.md` documents the scripting surface, with provenance marked per claim: `[docs]` for the official documentation and the shipped tool schema, `[observed]` for the tool description the runtime sends the model - real, but not on the docs site, so version-specific.

Globals: `agent`, `parallel`, `pipeline`, `workflow`, `phase`, `log`, `console`, `args`, `budget`, `setTimeout`, `clearTimeout`. Nothing else - no `fs`, no `fetch`, no `require`, no `eval`.

`agent(prompt, opts)` options, the complete set: `label`, `phase`, `schema`, `model`, `effort`, `isolation`, `agentType`, `stallMs`.

Three traps the file exists to stop:

- **`Date.now()`, `Math.random()` and argless `new Date()` throw**, and a static pre-check rejects the script before launch - they would break resume.
- **`parallel()` is a barrier and takes thunks.** `pipeline()` has no barrier between stages and is the right default; a barrier is justified only when the next stage needs cross-item context from all of the previous one.
- **`agent()` resolves `null`** on a skip or terminal error, and **throws** on schema-validation failure, budget exhaustion or the 1000-agent cap. Inside `parallel`/`pipeline` throws become `null` per slot; a bare top-level `await agent(...)` propagates.

---

## Verification is a phase, not a promise

Parallel agents are confidently wrong at scale. Nothing reaches the report unverified.

| Finding class | Verification |
|---|---|
| Code defect | An independent agent tries to **refute** it: "default to refuted unless you can show the failing input" |
| Cross-file claim | Re-read the cited `file:line`. No citation, no finding |
| Factual claim | Strict majority across 3 independent checkers |
| Security finding | Reproduce the path from untrusted input to sink, or downgrade the severity |

One verdict vocabulary everywhere - `CONFIRMED`, `PLAUSIBLE`, `UNVERIFIED`, `REFUTED`. **`UNVERIFIED` means the check could not run and is never reported as refuted.** A dead verifier is not evidence of anything.

Priority is computed, not felt: `severity x confidence x blast_radius`, ties broken by lower fix cost. Refuted findings are dropped but **counted** in the report, and a silent agent becomes a stated coverage gap rather than a clean result.

---

## Security

A security reviewer is mandatory - not optional, not "if there is budget" - whenever the scope touches auth, user input, database queries, file paths, deserialization, secrets, payments, admin surfaces, migrations, CI config or key material. `references/routing.md` section 6 holds the authoritative trigger list: paths, content patterns and intent words, with exactly one documented narrowing exception.

Checked against **OWASP Top 10:2025**, verified against `owasp.org/Top10/2025/`. A03 Software Supply Chain Failures and A10 Mishandling of Exceptional Conditions are new; SSRF folded into A01. A10 is easy to miss with pattern matching, because failing open looks like ordinary error handling - the skill tells the agent to trace the **error path** of every authorization check.

"Security veto" as an unconditional override is gone. It produced unusable reports. The reviewer holds a floor on trade-offs and must always state a secure alternative; on **facts** it wins by evidence like anyone else.

Every prompt carries: *report the location and shape of any secret, never its value.*

`references/security.md` section 6 covers running the swarm safely - prompt injection through analyzed content, the fact that Workflow subagents always run in `acceptEdits` regardless of your session's permission mode, and why an agent message never constitutes authorization.

---

## Cost

A swarm is meaningfully more expensive than one conversation. The skill is required to say so at the approval gate.

**21 of the 86 plugin agents in the reference snapshot default to opus.** Assembling a roster by picking the most impressive-sounding specialist per domain produces an all-opus wave that nobody chose. Route the fan-out to `sonnet` or `haiku` and spend `opus` on the two stages that decide report quality - verification and synthesis.

Price a large run by executing one directory first. A workflow that schedules more than 25 agents, or projects past 1.5M tokens, raises a `Large workflow` warning in the task panel.

---

## Anti-patterns

| Do not | Do |
|---|---|
| Name an agent from memory | Discover in Phase 0 |
| Send `Agent` calls in separate messages | One message per wave |
| Fan out 40 agents by hand | Use `Workflow` |
| Report unverified findings | Phase 6, always |
| Ask an agent to "review the code" | One question and a return schema |
| Paste findings into a fresh agent | `SendMessage` to the original |
| Use `worktree` isolation by default | Only when agents contend for the same files |
| Claim a platform limit | Cite the env var and its default |

---

## Requirements

Claude Code v2.1.220 recommended. Workflows need v2.1.154+ and a paid plan; on Pro, enable **Dynamic workflows** in `/config`.

No plugins are required. The skill discovers whatever is installed and degrades to `general-purpose` with a persona prompt when no specialist fits - a first-class path, not a fallback hack. `references/agents.md` section 4 maps every remaining gap to the plugin that would close it.

---

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). One rule above all others: **do not add an agent name, tool, parameter or limit you have not verified against the installed Claude Code.** Cite where you verified it.

## License

MIT - see [LICENSE](LICENSE).

## Changelog

See [CHANGELOG.md](CHANGELOG.md). v3.0.0 remains available at the `v3.0.0` tag.
