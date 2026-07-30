# Changelog

All notable changes to Swarm Turbo will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [4.0.1] - 2026-07-29

Invocation and permission fixes found by asking a question the v4.0 release did not answer: does `/swarm-turbo` still work?

It does - the skill directory name is the command, because custom commands were merged into skills. Verifying that surfaced three defects in v4.0.

### Removed

- **`allowed-tools` from `SKILL.md`.** That field is a **permission pre-approval for the invoking turn**, not a tool filter - the opposite of how v4.0 used it. Listing `Write`, `Edit` and `Bash` there silently auto-approved file writes and shell commands for a skill whose whole job is spawning dozens of agents. Your normal permission rules now apply. `disallowed-tools` is the field that actually removes tools from the pool.
- **`commands/swarm-turbo.md`.** Where a skill and a command share a name, the skill takes precedence, so the file could never run - and in the plugin install path it would have collided with the skill on the same namespaced command. A duplicate that cannot execute is exactly the drift this project exists to avoid.

### Added

- **`argument-hint: [what to analyze, and how deep]`** so autocomplete shows what to type.
- **An explicit `$ARGUMENTS` section at the top of `SKILL.md`.** Without the placeholder, Claude Code appends the typed request as `ARGUMENTS: <value>` at the very end - after the entire protocol. The request now lands where Phase 1 reads it, and the section is worded to read correctly when Claude invokes the skill itself with no arguments.
- A section documenting how the skill is invoked, and why there is no command file.
- Frontmatter guidance in `CONTRIBUTING.md`, including why `context: fork` must not be set here: a forked subagent has no `Workflow` tool and no `AskUserQuestion`, which would break both the engine choice and the approval gate.

### Fixed

- `INSTALL.md` no longer tells you to copy a command file that cannot run, and the upgrade steps now remove a v3 one if you have it.
- The plugin-path note now states that the bare `/swarm-turbo` also works alongside the namespaced `/swarm-turbo:swarm-turbo`.

### Verified against

`code.claude.com/docs/en/skills` - the frontmatter field table, "How a skill gets its command name", and the precedence rule for a skill and a command sharing a name.

---

## [4.0.0] - 2026-07-29 - REBUILD

Rebuilt against **Claude Code v2.1.220**. Breaking: the six flat reference files are replaced by `references/`, and the agent registry no longer exists as a hardcoded list.

### The reason for a rebuild

v3's registry of 36 named specialists did not correspond to reality. Not one of `sast-analyst`, `api-security-expert`, `compliance-auditor`, `frontend-security-expert`, `debug-strategist`, `api-developer`, `llm-developer`, `agent-coordinator`, `context-optimizer`, `cross-platform-architect`, `validation-specialist`, `aws-architect`, `azure-architect`, `gcp-architect`, `cicd-engineer`, `rust-developer`, `go-developer`, `cpp-developer`, `java-architect`, `kotlin-developer`, `scala-developer`, `bash-scripter`, `powershell-developer`, `haskell-developer`, `elixir-developer` or `embedded-developer` existed as a spawnable `subagent_type`. Every roster in the skill pointed at agents that could not be spawned, and `Bash` was listed as a subagent type, which it is not.

The verified names on the reference machine were different: `security-auditor`, `backend-security-coder`, `debugger`, `backend-architect`, `rust-pro`, `golang-pro`, `cpp-pro`, `java-pro`, `scala-pro`, `bash-pro`, `haskell-pro`, `elixir-pro`, `kubernetes-architect`, `terraform-specialist`, `deployment-engineer`, and so on.

### Added

#### Verified discovery, replacing the hardcoded registry
- **Phase 0 is mandatory.** `scripts/discover-agents.ps1` and `scripts/discover-agents.sh` read `enabledPlugins` from every settings file and enumerate agents in Claude Code's real precedence order: project, user, enabled plugins
- Agents from **disabled** plugins are excluded — they are not valid `subagent_type` values even though the files remain on disk
- Output is a five-column TSV whose **column 4 is the value to pass as `subagent_type`**; `-Json` on the PowerShell variant for scripting
- Ambiguous names are reported explicitly, with every scoped id that resolves them
- Reference snapshot of the roster, dated, plus a **gap map** naming the plugin that would close each remaining gap

#### The Workflow engine
- `references/workflows.md`: the complete scripting surface, with **provenance marked per claim** — `[docs]` for official documentation and the shipped tool schema, `[observed]` for the tool description the runtime sends the model
- Documented globals: `agent`, `parallel`, `pipeline`, `workflow`, `phase`, `log`, `console`, `args`, `budget`, `setTimeout`, `clearTimeout`
- Complete `agent()` option set: `label`, `phase`, `schema`, `model`, `effort`, `isolation`, `agentType`, `stallMs`
- The determinism rule that silently rejects scripts: `Date.now()`, `Math.random()` and argless `new Date()` throw, and a static pre-check refuses the script before launch
- `pipeline` vs `parallel` — barrier semantics, thunk requirement, when a barrier is actually justified
- Error semantics: `null` on skip or terminal error, **throws** on schema failure, budget exhaustion and the 1000-agent cap

#### Three saved workflow commands
- `/swarm-audit` — one auditor per file, N independent refutation attempts per finding, ranked report. Derives its own file cap from the 1000-agent run limit and logs the reduction
- `/swarm-review` — six review dimensions in parallel, per-finding verification, merged summary. A dimension whose reviewer dies is reported as **uncovered**, never as clean
- `/swarm-migrate` — rules derived from the codebase, one agent per file, independent verification, `dryRun`, optional `verifyCmd`. Requires `from` and `to` and refuses to run blind

#### Three support subagents
- `swarm-turbo-recon` (haiku) — cheap structural reconnaissance, capped at 60 lines
- `swarm-turbo-verifier` (sonnet, effort high) — adversarial verification, defaults to refuted, read-only
- `swarm-turbo-synthesizer` (opus, effort high) — dedupe, conflict resolution, ranking, citation

#### Primitives v3 did not know about
- `SendMessage` to resume an agent **with its context intact**, replacing the habit of pasting findings into a fresh agent
- `TaskStop` for cancelling a runaway agent
- `isolation: "worktree"` — documented as being for agents that contend for the **same** files, with an explicit warning that a worktree hides the result from any agent outside it
- Per-call `model` routing, and `effort` where it actually exists
- Agent teams, correctly gated behind `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1`

#### Adversarial verification as a required phase
- One verdict vocabulary everywhere: `CONFIRMED`, `PLAUSIBLE`, `UNVERIFIED`, `REFUTED`
- `UNVERIFIED` means the check could not run and is **never** reported as refuted
- Strict majority, not a 1–1 split, decides survival
- Refuted findings are dropped but **counted** in the report
- A silent agent becomes a stated coverage gap, not an absent finding

#### Also added
- `.claude-plugin/plugin.json` — the repository is installable as a plugin, with the namespacing and ignored-frontmatter caveats documented
- OWASP **Top 10:2025**, verified against `owasp.org/Top10/2025/`
- Cost discipline: 21 of the 86 snapshot agents default to opus, so the fan-out is routed to cheaper models and opus is reserved for verification and synthesis

### Changed

- **`Task` → `Agent`**, with its real parameter set. `description` is **required** and was absent from every v3 example, so every one of them would have failed validation
- Agents run **in the background by default**; `run_in_background: false` is what you set when you need the result before continuing
- Concurrency corrected to the documented defaults with their env vars: 20 concurrent (`CLAUDE_CODE_MAX_CONCURRENT_SUBAGENTS`), 200 per session (`CLAUDE_CODE_MAX_SUBAGENTS_PER_SESSION`), nesting depth 3 (`CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH`); inside a Workflow, `min(16, max(2, cores-2))` concurrent and 1000 total
- The 8-agent ceiling is kept but relabelled as a **synthesis-quality heuristic**, not a platform limit
- Security veto replaced by a **security floor**: the reviewer holds trade-offs and must state a secure alternative, but on facts it wins by evidence like anyone else
- Slash-command grammar is now a structured `args` object, documented and validated, instead of positional words the scripts never read
- File layout: `references/` and `scripts/`, with **exactly one owner per rule**. In v3, routing lived in three files, security triggers in two, error handling in two and agent prompts in two — with the copies disagreeing
- `SKILL.md` frontmatter reduced to verified fields only (see 4.0.1: `allowed-tools` was later removed, its semantics being a permission grant rather than a filter)

### Removed

- The 36-agent hardcoded registry, and `Bash` as a subagent type
- **Per-agent timeouts** (`timeoutPerAgent: 120000`, "default 2 minutes / extended 5 minutes") — no such setting exists
- The fabricated token-accounting model (6000 total, 150 in, 400 out), whose arithmetic did not balance
- Pseudo-code presented as API: `class DomainRouter`, `interface RoutingDecision`, `interface SwarmBudget`, `def check_veto`, `def deduplicate`, `FUNCTION selectAgents`, `FUNCTION selectPattern` — all replaced by numbered procedures
- The invented `backend-only` CLI mode, which two files documented with different syntax
- "TodoWrite integration" as a per-agent progress claim — subagents cannot write to the parent's todo list, so tracking is per **wave**
- Emoji from CLI output
- OWASP Top 10:2021

### Fixed

- Nested code fences that terminated their outer block early, scrambling three of the most important output templates
- Five duplicated specifications that disagreed with each other, each now with a single owner
- The token-budget arithmetic that used 150 tokens per agent in one table and 200 in another
- The routing formula whose stated conclusion contradicted its own weights
- Discovery listing the same agent twice when Claude Code is launched from the home directory
- Every internal cross-reference; reference files now link siblings, not `references/`-prefixed paths a reader cannot resolve

### Verification performed on this release

- Tool names and schemas read from the installed `@anthropic-ai/claude-code` package rather than from memory
- The `Agent`, `Workflow`, `TodoWrite`, `Monitor` and `ReportFindings` input schemas checked field by field
- The three workflow scripts parsed with the runtime's own parser options, checked for `meta`-first and pure-literal compliance, for banned non-deterministic calls, and for the script size limit
- The three workflow scripts executed against DSL stubs across **11 scenarios including failure injection** — dead verifiers, dead reviewers, unrecognised arguments, missing required arguments, dry run. No scenario threw, and no scenario let "did not run" be reported as "clean"
- Discovery scripts syntax-checked and run end to end on Windows, from both a home directory and a project directory, plus JSON output validated
- Every agent name in every file cross-checked against live discovery output; every plugin name cross-checked against the marketplace directories
- An independent adversarial QA pass over the first draft found 4 P0 and 18 P1 defects, all fixed before release

---

## [3.0.0] - 2026-02-09 - TURBO RELEASE

### Added

#### Agent System
- **36+ specialized agents** from 24 globally installed plugins
- **15 language specialists** (Python, TypeScript, JavaScript, Rust, Go, C++, Java, Kotlin, Scala, Bash, PowerShell, Haskell, Elixir, Django, FastAPI)
- **6 development agents** (debug-strategist, backend-architect, api-developer, frontend-developer, mobile-developer, cross-platform-architect)
- **8 infrastructure agents** (deployment-engineer, validation-specialist, kubernetes-architect, aws/azure/gcp-architect, cicd-engineer)
- **4 security agents** (sast-analyst, compliance-auditor, api-security-expert, frontend-security-expert)
- **4 AI/ML agents** (llm-developer, agent-coordinator, context-optimizer, mlops-engineer)

#### Orchestration
- **5 orchestration modes:** SINGLE, PARALLEL, HIERARCHICAL, ADAPTIVE, MESH
- **Hierarchical swarm patterns** with multi-wave execution and context passing
- **Adaptive mode** for dynamic agent selection based on exploration
- **MESH mode** for high-stakes cross-validation
- Increased max parallel agents from 5 to 8

#### Intelligence
- **Intelligent Domain Router** with AI-powered agent selection
- **Multi-dimensional analysis:** keywords, file patterns, language detection
- **Automatic security agent inclusion** when touching sensitive code
- **Git context analysis** (commits, staged changes, branch names)
- **Project structure inference** (monorepo detection, framework detection)

#### Security
- **Security-first protocols** with mandatory inclusion rules
- **Security veto power** - security agents can reject insecure recommendations
- **Sensitive data protection** with automatic sanitization
- **OWASP Top 10** focused security scanning
- **Compliance checks** (GDPR, SOC2, HIPAA, PCI)

#### Synthesis
- **7-stage synthesis pipeline:** Collect, Normalize, Deduplicate, Correlate, Conflict, Prioritize, Present
- **Cross-domain correlation** - links related findings across different domains
- **Advanced conflict resolution** with 5-level hierarchy
- **Semantic deduplication** - finds similar issues with different descriptions
- **Attack chain detection** - identifies combined vulnerabilities

#### Documentation
- **Comprehensive documentation** across 7 specialized modules
- **agent-matrix.md** - Complete registry of all 36+ agents with optimal prompts
- **domain-router.md** - Intelligent routing algorithm and keyword weights
- **orchestration-patterns.md** - 5 orchestration modes + 6 specialized patterns
- **synthesis-engine.md** - Multi-stage synthesis with conflict resolution
- **security-protocols.md** - Security-first execution rules
- **optimization-guide.md** - Performance tuning and token management
- **INSTALL.md** - Detailed installation guide with troubleshooting

### Changed

- **Max parallel agents:** 5 → 8
- **Domain coverage:** 4 domains → 6 domains (added Languages, AI/ML)
- **Token budget per agent:** ~500 → ~400 tokens (optimized)
- **Approval gate:** Still mandatory (security requirement)
- **Synthesis:** Basic merge → Advanced 7-stage pipeline

### Improved

- **Domain detection** now uses weighted keywords and file patterns
- **Language detection** supports 15+ languages with framework-specific specialists
- **Security scanning** now follows OWASP Top 10 methodology
- **Conflict resolution** with automated rule-based system + user escalation
- **Report format** with cross-domain correlations and conflict resolution sections
- **Token efficiency** through structured output and compression rules

---

## [2.0.0] - 2026-02-03 - Previous Version (Swarm Mode)

### Features (for comparison)

- 4 core Claude Code agents (Explore, Plan, Bash, general-purpose)
- 6 virtual specialists (via prompts)
- 4 domains (Development, Security, Infrastructure, Core)
- PARALLEL orchestration mode only
- Max 5 parallel agents
- Basic synthesis (merge + deduplicate + rank)
- Manual security agent selection
- Keyword-based domain detection
- 4 swarm patterns

---

## Version Comparison

| Feature | v2.0 (Swarm Mode) | v3.0 (Swarm Turbo) |
|---------|-------------------|-------------------|
| **Agents** | 4 core + 6 virtual | 36+ specialized |
| **Max Parallel** | 5 | 8 |
| **Domains** | 4 | 6 |
| **Languages** | Generic | 15 specialists |
| **Orchestration** | Parallel | 5 modes |
| **Security** | Manual | Auto + veto power |
| **Routing** | Keywords | AI-powered |
| **Synthesis** | 3 stages | 7 stages |
| **Correlation** | None | Cross-domain |
| **Conflict Resolution** | Basic | 5-level hierarchy |

---

## Upgrade Guide (v2 → v3)

### Breaking Changes

None. v3.0 is fully backward compatible with v2.0 requests.

### New Requirements

- **24 plugins** must be installed for full functionality
- Partial functionality available with subset of plugins

### Migration

1. Install required plugins (see INSTALL.md)
2. Copy swarm-turbo skill to `.claude/skills/` or `.agent/skills/`
3. Use `/swarm-turbo` instead of `/swarm` or `/swarm-mode`
4. Review new orchestration modes and use appropriately

### Recommended Updates

- **Security audits:** Will now automatically include security agents
- **Multi-language projects:** Will detect and use language specialists
- **Infrastructure reviews:** Will leverage infrastructure agents
- **Complex audits:** Consider using HIERARCHICAL mode

---

## Roadmap

### Planned for v3.1

- **Agent learning:** Remember successful agent combinations
- **Custom patterns:** User-defined orchestration patterns
- **Performance metrics:** Track synthesis time and token usage
- **Plugin auto-install:** Automatic plugin installation when needed

### Planned for v4.0

- **Streaming synthesis:** Real-time results as agents complete
- **Agent voting:** Weighted voting for conflict resolution
- **Context sharing:** Direct agent-to-agent communication
- **Visual reports:** HTML/PDF report generation

---

## Links

- **Repository:** https://github.com/renanfita/swarm-turbo-skill
- **Issues:** https://github.com/renanfita/swarm-turbo-skill/issues
- **Previous Version:** https://github.com/renanfita/swarm-mode-skill
