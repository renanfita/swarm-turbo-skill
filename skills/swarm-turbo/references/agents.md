# Agents

Who exists, how to name them, and what to say to them.

---

## 1. The roster is discovered, not remembered

`SKILL.md` Phase 0 is mandatory. The table in section 3 is a **snapshot taken on 2026-07-29** on this machine, useful for planning and for spotting gaps. It is not authority. Authority is the discovery script's output for the current session.

A snapshot goes stale the moment a plugin is enabled or disabled. Discovery costs one Bash call.

---

## 2. Built-in subagent types

| `subagent_type` | Model | Tools | Use for | Traps |
|---|---|---|---|---|
| `Explore` | inherits (capped at Opus on the Claude API) | read-only, Write/Edit denied | Mapping a codebase, finding the files that matter | One-shot. Returns no agent id, so it **cannot be resumed or messaged**. Skips CLAUDE.md and the git snapshot. Pass a thoroughness level: `quick`, `medium`, `very thorough`. |
| `Plan` | inherits | read-only | Research during plan mode | Same one-shot limitation as `Explore`. |
| `general-purpose` | inherits | everything available to subagents | Anything without a fitting specialist; the persona carrier | Costs more than `Explore` for pure search. |
| `fork` | same as main session | same as main session | Continuing the current line of work with full history | Always inherits the parent model; `model` is ignored. |

Tools **removed from every subagent**: `Agent` (at the nesting depth limit), `AskUserQuestion`, `EndConversation`, `EnterPlanMode`, `ExitPlanMode`, `ScheduleWakeup`, `TaskOutput`, `Workflow`. Consequences that matter:

- **A subagent cannot ask the user anything.** Every ambiguity must be resolved before dispatch, or returned as a question in its result.
- **A subagent cannot launch a Workflow.** Only the main thread orchestrates at that level.
- Nesting is capped at depth 3 by default (`CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH`), so plan for at most two layers below you.

---

## 3. Verified snapshot - 89 agents

86 agents from the 54 plugins enabled in `~/.claude/settings.json`, plus the 3 shipped with this skill. Verified by running the discovery script on 2026-07-29. `model` is the agent definition's own default; where two values appear, different plugins ship different defaults for the same name - pick with the scoped id.

### Architecture and backend

| Agent | Model | From plugin(s) |
|---|---|---|
| `backend-architect` | inherit | api-scaffolding, backend-api-security, backend-development, database-cloud-optimization, data-engineering, multi-platform-apps |
| `architect-review` | opus | comprehensive-review |
| `code-architect` | sonnet | feature-dev |
| `graphql-architect` | opus | api-scaffolding, backend-development |
| `event-sourcing-architect` | inherit | backend-development |
| `temporal-python-pro` | inherit | backend-development |
| `legacy-modernizer` | sonnet | code-refactoring |

### Languages

| Agent | Model | From plugin |
|---|---|---|
| `python-pro` | opus | python-development |
| `django-pro` | opus | api-scaffolding, python-development |
| `fastapi-pro` | opus | api-scaffolding, python-development |
| `typescript-pro` | opus | javascript-typescript |
| `javascript-pro` | inherit | javascript-typescript |
| `rust-pro` | opus | systems-programming |
| `golang-pro` | opus | systems-programming |
| `cpp-pro` | opus | systems-programming |
| `c-pro` | opus | systems-programming |
| `java-pro` | opus | jvm-languages |
| `csharp-pro` | inherit | jvm-languages |
| `scala-pro` | inherit | jvm-languages |
| `elixir-pro` | inherit | functional-programming |
| `haskell-pro` | sonnet | functional-programming |
| `bash-pro` | sonnet | shell-scripting |
| `posix-shell-pro` | sonnet | shell-scripting |
| `sql-pro` | inherit | database-design |

### Frontend, mobile and design

| Agent | Model | From plugin(s) |
|---|---|---|
| `frontend-developer` | inherit | application-performance, frontend-mobile-development, frontend-mobile-security, multi-platform-apps |
| `mobile-developer` | inherit | frontend-mobile-development, multi-platform-apps |
| `ios-developer` | inherit | multi-platform-apps |
| `flutter-expert` | inherit | multi-platform-apps |
| `ui-designer` | inherit | ui-design |
| `ui-ux-designer` | sonnet | multi-platform-apps |
| `design-system-architect` | inherit | ui-design |
| `accessibility-expert` | inherit | ui-design |

### Infrastructure and cloud

| Agent | Model | From plugin(s) |
|---|---|---|
| `kubernetes-architect` | opus | cicd-automation, cloud-infrastructure, kubernetes-operations |
| `cloud-architect` | sonnet / opus | cicd-automation, cloud-infrastructure, database-cloud-optimization |
| `hybrid-cloud-architect` | opus | cloud-infrastructure |
| `terraform-specialist` | opus | cicd-automation, cloud-infrastructure, deployment-strategies |
| `deployment-engineer` | haiku / inherit | cicd-automation, cloud-infrastructure, deployment-strategies |
| `network-engineer` | sonnet | cloud-infrastructure |
| `service-mesh-expert` | inherit | cloud-infrastructure |

`deployment-engineer` ships as **haiku** in two plugins and `inherit` in a third. For a real deployment review, address the `inherit` one or override `model`.

### Security

| Agent | Model | From plugin(s) |
|---|---|---|
| `security-auditor` | opus / sonnet | backend-development, comprehensive-review, security-compliance, security-scanning |
| `backend-security-coder` | sonnet | backend-api-security, data-validation-suite |
| `frontend-security-coder` | sonnet | frontend-mobile-security |
| `mobile-security-coder` | sonnet | frontend-mobile-security |
| `threat-modeling-expert` | inherit | security-scanning |

### Reverse engineering

| Agent | Model | From plugin |
|---|---|---|
| `reverse-engineer` | opus | reverse-engineering |
| `malware-analyst` | opus | reverse-engineering |
| `firmware-analyst` | opus | reverse-engineering |

### Debugging, performance and operations

| Agent | Model | From plugin(s) |
|---|---|---|
| `debugger` | sonnet | debugging-toolkit, error-debugging, error-diagnostics, incident-response, unit-testing |
| `error-detective` | sonnet | error-debugging, error-diagnostics, incident-response |
| `incident-responder` | sonnet | incident-response |
| `devops-troubleshooter` | sonnet | cicd-automation, incident-response |
| `observability-engineer` | inherit | application-performance |
| `performance-engineer` | sonnet / inherit | application-performance, backend-development, performance-testing-review |
| `dx-optimizer` | sonnet | debugging-toolkit |

### Data and ML

| Agent | Model | From plugin(s) |
|---|---|---|
| `database-architect` | opus / inherit | database-cloud-optimization, database-design |
| `database-optimizer` | inherit | database-cloud-optimization, database-migrations |
| `database-admin` | sonnet | database-migrations |
| `data-engineer` | opus | data-engineering |
| `data-scientist` | inherit | machine-learning-ops |
| `ml-engineer` | inherit | machine-learning-ops |
| `mlops-engineer` | inherit | machine-learning-ops |

### Review and code quality

| Agent | Model | From plugin(s) |
|---|---|---|
| `code-reviewer` | opus / sonnet | codebase-cleanup, code-documentation, code-refactoring, comprehensive-review, feature-dev, incident-response, pr-review-toolkit, tdd-workflows |
| `code-simplifier` | opus | pr-review-toolkit |
| `code-explorer` | sonnet | feature-dev |
| `comment-analyzer` | inherit | pr-review-toolkit |
| `silent-failure-hunter` | inherit | pr-review-toolkit |
| `type-design-analyzer` | inherit | pr-review-toolkit |
| `pr-test-analyzer` | inherit | pr-review-toolkit |

`code-reviewer` exists in eight enabled plugins with **different bodies and different models**. Always address it with a scoped id, e.g. `comprehensive-review:code-reviewer` (opus, broad) or `feature-dev:code-reviewer` (sonnet, confidence-filtered).

### Testing

| Agent | Model | From plugin(s) |
|---|---|---|
| `test-automator` | sonnet | backend-development, codebase-cleanup, incident-response, performance-testing-review, unit-testing |
| `tdd-orchestrator` | opus | backend-development, tdd-workflows |

### AI and LLM

| Agent | Model | From plugin |
|---|---|---|
| `ai-engineer` | inherit | llm-application-dev |
| `prompt-engineer` | inherit | llm-application-dev |
| `vector-database-engineer` | inherit | llm-application-dev |

### Documentation

| Agent | Model | From plugin(s) |
|---|---|---|
| `docs-architect` | sonnet | code-documentation, documentation-generation |
| `api-documenter` | sonnet | documentation-generation |
| `reference-builder` | haiku | documentation-generation |
| `tutorial-engineer` | sonnet | code-documentation, documentation-generation |
| `mermaid-expert` | haiku | documentation-generation |

### Meta and tooling

| Agent | Model | From plugin |
|---|---|---|
| `agent-creator` | sonnet | plugin-dev |
| `plugin-validator` | inherit | plugin-dev |
| `skill-reviewer` | inherit | plugin-dev |
| `conversation-analyzer` | inherit | hookify |

### Agent-team roles

| Agent | Model | From plugin |
|---|---|---|
| `team-lead` | opus | agent-teams |
| `team-implementer` | opus | agent-teams |
| `team-reviewer` | opus | agent-teams |
| `team-debugger` | opus | agent-teams |

These are teammate roles. They only form a team when `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1` is set. Without it they still work as ordinary subagents, but there is no shared task list and no inter-agent messaging.

### Shipped with Swarm Turbo

| Agent | Model | Role |
|---|---|---|
| `swarm-turbo-recon` | haiku | Cheap, fast structural reconnaissance. Wave 0 of any large swarm. |
| `swarm-turbo-verifier` | sonnet | Adversarial verification. Tries to refute a finding; defaults to refuted. |
| `swarm-turbo-synthesizer` | opus | Merges multi-agent output into one deduplicated, ranked, cited report. |

---

## 4. Gap map - what is still not installed

Every major language, cloud and security gap was closed on 2026-07-29. What remains are genuine gaps. **Do not invent an agent for them.** Use `general-purpose` with a persona prompt, and if the gap recurs, tell the user which plugin closes it.

| Domain | Plugin that would close it (not enabled) |
|---|---|
| Ruby, PHP | `web-scripting@wshobson-agents` |
| Julia | `julia-development@wshobson-agents` |
| .NET architecture (beyond `csharp-pro`) | `dotnet-contribution@wshobson-agents` |
| Embedded / ARM Cortex | `arm-cortex-microcontrollers@wshobson-agents` |
| Blockchain, smart contracts | `blockchain-web3@wshobson-agents` |
| Game development (Unity, Bukkit) | `game-development@wshobson-agents` |
| Payment integrations | `payment-processing@wshobson-agents` |
| Monorepo architecture | `developer-essentials@wshobson-agents` |
| C4 architecture diagrams | `c4-architecture@wshobson-agents` |
| Visual / accessibility validation | `accessibility-compliance@wshobson-agents` |
| Context-window engineering | `context-management` or `agent-orchestration@wshobson-agents` (`context-manager`) |
| SEO | `seo-content-creation`, `seo-technical-optimization`, `seo-analysis-monitoring` |
| Business, finance, HR, legal | `business-analytics`, `quantitative-trading`, `startup-business-analyst`, `hr-legal-compliance` |
| Marketing, sales, support | `content-marketing`, `customer-sales-automation` |
| Agent SDK verification | `agent-sdk-dev@claude-plugins-official` |

Several disabled plugins only re-package agents you already have - `full-stack-orchestration`, `observability-monitoring`, `distributed-debugging`, `framework-migration`, `dependency-management`, `git-pr-workflows`, `deployment-validation`, `api-testing-observability`, `team-collaboration`, `code-simplifier`. Enabling them adds scoped ids, not capability, and makes name collisions worse. Do not recommend them to close a gap.

`swarm-hype@local` and `ergon-autonomous@local` are explicitly disabled. `swarm-hype`'s `swarm-scout` and `swarm-synthesizer` are therefore **not available**; their replacements ship with this skill under the `swarm-turbo-` prefix.

---

## 5. Persona prompts for `general-purpose`

When there is no specialist, the persona goes in the prompt. This is a first-class path, not a fallback hack - a well-scoped `general-purpose` agent with a sharp persona beats a mis-matched specialist.

Template:

```
ROLE: You are a <specialty> reviewer. <One sentence on what that discipline optimizes for.>
SCOPE: <exact paths or globs>
TASK: <one question>
EXCLUDE: <what other agents in this wave cover - do not duplicate>
METHOD: <2-4 concrete steps: what to read, what to grep, what to prove>
RETURN: <field list or JSON schema>. Most severe first. Max <N> items.
        Every item cites file:line. If you cannot cite it, do not report it.
        Report the location and shape of any secret, never its value.
```

Worked example - the Ruby gap:

```
ROLE: You are a Ruby reviewer. You optimize for making metaprogramming legible and for
      keeping Rails callbacks from hiding control flow.
SCOPE: app/**/*.rb, lib/**/*.rb
TASK: Where does dynamic dispatch or a callback make behaviour unpredictable at the call site?
EXCLUDE: security issues and test coverage - other agents cover those.
METHOD: 1) grep for define_method, method_missing, send, instance_eval, const_get
        2) for each hit, decide whether the receiver set is knowable from local context
        3) list every model callback and check whether it performs I/O or mutates
           other records
RETURN: [{file, line, pattern, why_unpredictable, failing_input, fix}]
        Most severe first. Max 12. Every item cites file:line.
```

Persona seeds for the remaining gaps in section 4 - expand each into the template above:

- **Ruby**: metaprogramming legibility, Rails callback side effects, N+1 through associations, unsafe `send`.
- **PHP**: superglobal handling, type juggling comparisons, autoload assumptions, `include` of user-influenced paths.
- **Embedded / ARM**: interrupt safety, volatile correctness, stack sizing, blocking calls inside ISRs.
- **Blockchain**: reentrancy, integer handling, access control on privileged functions, oracle trust.
- **Payments**: idempotency keys, webhook signature verification, currency and rounding, PCI scope creep.
- **Monorepo**: dependency graph cycles, build-cache correctness, package boundary leaks.
- **Context engineering**: chunk boundaries, retrieval relevance, prompt-token accounting, cache friendliness.

---

## 6. Model and effort routing

`model` is a per-call override on the `Agent` tool. **`effort` is not** - it is subagent-definition frontmatter, and a per-call option only inside a Workflow's `agent()`. Defaults are usually right; override when the task shape clearly differs from the agent's default.

| Task shape | `model` | `effort` (frontmatter, or Workflow `agent()`) |
|---|---|---|
| File discovery, listing, mechanical extraction | `haiku` | `low` |
| Standard per-file review, transformation | `sonnet` | inherit |
| Architecture, cross-cutting reasoning, final synthesis | `opus` | `high` |
| Adversarial verification of a contested claim | `opus` | `xhigh` |

`CLAUDE_CODE_SUBAGENT_MODEL`, if set, overrides every layer of this. Check it before blaming a router.

Cost discipline matters more now than it did with 51 agents: **21 of the 86 installed agents default to opus.** A roster assembled by picking the most impressive-sounding specialist for each domain can be an all-opus wave without anyone deciding that. Route the fan-out to `sonnet` or `haiku` and spend `opus` on the two stages that decide report quality - verification and synthesis.

---

## 7. Writing a swarm prompt - checklist

- [ ] Self-contained. The subagent sees your `prompt` and nothing else - **not** the conversation, not the reasoning that led here, not context you are silently relying on.
- [ ] Exactly one job.
- [ ] Scope stated as paths or globs, not prose.
- [ ] `EXCLUDE` names what its siblings cover.
- [ ] Return shape is explicit, with a hard item cap.
- [ ] "Cite `file:line` or do not report it."
- [ ] "Report the location and shape of secrets, never their value."
- [ ] For a verifier: "Default to refuted unless you can show a concrete failing input."
- [ ] Final text **is** the return value - tell the agent not to write confirmations like "Done."
