# Contributing to Swarm Turbo

Thank you for your interest in contributing to Swarm Turbo. This document covers the guidelines, and one rule that matters more than all of them.

---

## The one rule

**Do not add an agent name, tool, parameter or limit you have not verified against the installed Claude Code.** Cite where you verified it: a docs URL, a shipped schema file, or the output of `scripts/discover-agents`.

v3 shipped 36 agent names that did not exist on any machine. Every roster pointed at agents that could not be spawned, and nothing in the skill could detect it. That is the failure mode this project now guards against above all others.

Corollaries:

- Rosters name agents from the verified snapshot in `references/agents.md`, and the skill re-verifies at runtime in Phase 0. A snapshot is planning material, never authority.
- A limit is stated with its env var and its default, or it is not stated. "Max 8 parallel agents" without a source is how v3 got it wrong.
- Pseudo-code is not API. If it reads like a function signature, it must be one. v3 shipped `class DomainRouter`, `interface SwarmBudget` and `def check_veto` as if a runtime existed.
- Every rule has exactly one owner file. If you need it in two places, link - do not copy. Five of v3's duplicated specs had drifted apart.
- Mark provenance when documenting undocumented surface. `references/workflows.md` uses `[docs]` and `[observed]`; keep that discipline.

---

## How to contribute

### Reporting issues

- Check whether the issue already exists
- Provide a clear title and description
- Include:
  - Swarm Turbo version
  - `claude --version`
  - The relevant part of `scripts/discover-agents` output
  - Full error message or the unexpected behaviour
  - Steps to reproduce
- Tag appropriately (bug, enhancement, documentation)

If the report is "agent type not found", run discovery first and check whether you used the scoped id from column 4. That is the most common cause and it is not a bug.

### Suggesting enhancements

- **Routing:** keyword, file-pattern or directory signals the router misses
- **Patterns:** execution shapes that are genuinely different, not renamed
- **Workflows:** new saved workflows, or corrections to the DSL reference
- **Synthesis:** better deduplication, correlation or conflict resolution
- **Verification:** ways to make a finding harder to fake

### Submitting changes

1. **Fork the repository**

2. **Create a branch**
   ```bash
   git checkout -b feat/your-change
   ```

3. **Make your changes**
   - Follow the existing structure and voice
   - Update the owning file, not a copy of it
   - Verify anything factual before writing it down

4. **Commit**
   ```bash
   git commit -m "feat: description of your change"
   ```
   Conventional commits: `feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`

5. **Push and open a PR**
   - Describe the change and its motivation
   - **State how you verified every factual claim you added**
   - Reference related issues

---

## Development guidelines

### Adding an agent to a roster

Agents are not defined by this project - they come from plugins, or from `agents/`. To reference one:

1. **Verify it exists.** Run `scripts/discover-agents` and find it in the output. Note its scoped id (column 4) and its default model (column 2).
2. **Add it to `references/agents.md`** in the snapshot table, with its real model and source plugins. If the same name appears in several plugins with different models, say so.
3. **Add it to a roster** in `references/patterns.md` or a domain row in `references/routing.md`, using the **scoped id** where the bare name is ambiguous.
4. **If it does not exist**, it belongs in the gap map in `references/agents.md` section 4, paired with the plugin that would close the gap - plus a persona seed for `general-purpose`. Do not invent a name.

Never write an agent count into prose that will drift. The snapshot is dated; the discovery script is the source of truth.

### Changing SKILL.md frontmatter

Only these fields are real, and two of them are easy to get backwards:

- **`allowed-tools` is a permission pre-approval for the invoking turn, not a tool filter.** Listing a tool there auto-approves it without asking. Do not add it back to this skill: an orchestrator that spawns dozens of agents must not silently grant itself `Write`, `Edit` or `Bash`.
- **`disallowed-tools`** is the field that actually removes tools from the pool while the skill is active.
- For a personal or project skill, `name` is a **display label only** - the command comes from the directory name.
- `argument-hint` feeds autocomplete; keep it in sync with what the Request section expects.
- `context: fork` would run the skill in a subagent. Do not set it here: a subagent has no `Workflow` tool and no `AskUserQuestion`, which breaks the engine choice and the approval gate.

### Adding a support subagent

New agents in `agents/` use only verified frontmatter fields: `name`, `description`, `tools`, `disallowedTools`, `model`, `permissionMode`, `maxTurns`, `skills`, `mcpServers`, `hooks`, `memory`, `background`, `effort`, `isolation`, `color`.

- `name` must match the filename and must not contain `:`
- `color` accepts red, blue, green, yellow, purple, orange, pink, cyan
- Give reviewers and verifiers read-only tool sets. A verifier that can edit is not a verifier.
- State the return contract in the body: the final text **is** the return value

Remember that `permissionMode`, `hooks`, `mcpServers` and `skills` are **ignored for plugin subagents**, so do not rely on them if the agent may be distributed through the plugin path.

### Adding an execution pattern

Document it in `references/patterns.md` with: the trigger condition, the engine, the shape, and the failure mode. A pattern that is another pattern with different words does not earn a section.

### Modifying routing

`references/routing.md` owns all detection. Keep the arithmetic honest: if you change a weight, re-check every worked example in section 8 and every claim about which signal beats which.

### Modifying synthesis

`references/synthesis.md` owns merging, ranking and report format. If you change the priority formula, update the copy inside `agents/swarm-turbo-synthesizer.md`, which carries it for delegated synthesis - those two must agree.

### Changing security

`references/routing.md` section 6 owns the mandatory-trigger list. `references/security.md` owns authority, severity and safety. Security changes get extra scrutiny, and:

- The trigger list may be extended freely. Narrowing it requires a documented exception in the one place exceptions live.
- Never reintroduce an unconditional veto. A blocked recommendation must always come with a secure alternative.
- Keep the OWASP checklist pinned to the current published Top 10, with the verification date.

### Adding or changing a workflow

Workflow scripts are plain JavaScript run by the Workflow runtime. Before opening a PR, walk the checklist in `references/workflows.md` section 10. The ones that bite hardest:

- `meta` is the first statement and a pure literal
- no `Date.now()`, `Math.random()` or argless `new Date()` - a static pre-check rejects the script
- `parallel()` receives thunks, not promises
- `.filter(Boolean)` after every `parallel`/`pipeline`
- `phase` passed explicitly in `opts` inside stages
- every loop has a hard iteration cap
- a dead agent is reported as unverified, never as clean or as refuted

---

## Testing

There is no test runner. There is a standard of evidence.

1. **Parse every workflow script** with the runtime's own options (`sourceType: module`, `allowReturnOutsideFunction`, `allowAwaitOutsideFunction`), and check `meta`-first, pure-literal, banned calls and the 524288-byte limit.

2. **Run the workflow scripts against DSL stubs**, including failure injection: agents returning `null`, verifiers all dying, missing required `args`, unrecognised arguments, dry run. Assert that no path lets "did not run" be reported as "clean".

3. **Run both discovery scripts** on a real machine, from a home directory and from a project directory. Confirm no agent is listed twice and that disabled plugins are excluded.

4. **Cross-check every agent name** in every changed file against live discovery output.

5. **Check markdown**: balanced code fences (including four-backtick blocks wrapping inner fences), tables with separator rows, links that resolve.

6. **Exercise the skill end to end** on the smallest real scope:
   ```
   > Run /swarm-audit with args { scope: "src/**/*.ts", issue: "unhandled promise rejections", maxFiles: 3, votes: 1 }
   ```

State in the PR which of these you ran.

---

## Documentation

- Keep it current with the code
- Clear and concise; cut words that carry no information
- Examples that would actually run
- No emoji in anything a CLI will print

### Repository structure

```
├── README.md                       # Overview, quick start
├── INSTALL.md                      # Installation, verification, troubleshooting
├── CONTRIBUTING.md                 # This file
├── CHANGELOG.md                    # Version history
├── .claude-plugin/plugin.json      # Plugin manifest
├── skills/swarm-turbo/
│   ├── SKILL.md                    # Orchestration loop, verified Agent API, live limits
│   ├── references/
│   │   ├── agents.md               # Built-ins, roster snapshot, gap map, persona prompts
│   │   ├── routing.md              # Scoring, thresholds, mandatory security triggers
│   │   ├── patterns.md             # Execution modes, rosters, failure handling, cost
│   │   ├── workflows.md            # The Workflow DSL, with provenance marked
│   │   ├── synthesis.md            # Merge stages, conflict rules, report templates
│   │   └── security.md             # Triggers, severity rubric, OWASP 2025, swarm safety
│   └── scripts/
│       ├── discover-agents.ps1     # Phase 0, Windows
│       └── discover-agents.sh      # Phase 0, POSIX
├── agents/
│   ├── swarm-turbo-recon.md        # haiku  - structural reconnaissance
│   ├── swarm-turbo-verifier.md     # sonnet - adversarial verification
│   └── swarm-turbo-synthesizer.md  # opus   - dedupe, correlate, rank, cite
└── workflows/
    ├── swarm-audit.js
    ├── swarm-review.js
    └── swarm-migrate.js
```

There is deliberately no `commands/` directory. Custom commands were merged into skills, the skill directory name already provides `/swarm-turbo`, and where a skill and a command share a name the skill wins - so a command file could only drift out of sync.

---

## Code of conduct

- Be respectful and inclusive
- Focus on constructive feedback
- Help others learn
- Assume positive intent
- No harassment or discrimination

---

## Pull request process

1. **PR is reviewed** by maintainers
2. **Factual claims are spot-checked** against the installed Claude Code
3. **Feedback** may be requested
4. **Approval** from at least one maintainer
5. **Squash and merge** to main

A PR that adds an unverifiable claim will be asked for a source before anything else is discussed.

---

## Questions

Open an issue with the `question` tag.
