# Installation - Swarm Turbo v4.0

## Prerequisites

| Requirement | Notes |
|---|---|
| Claude Code | v2.1.220 recommended. Workflows need **v2.1.154+**; the concurrency env vars need v2.1.217+ |
| Plan | Dynamic workflows are available on all paid plans. On Pro, enable **Dynamic workflows** in `/config` |
| Plugins | **None required.** The skill discovers whatever is installed and falls back to `general-purpose` with a persona prompt |
| `jq` | Only for the POSIX discovery script's plugin enumeration. Without it, the script warns and still lists project and user agents |

Check your version:

```bash
claude --version
```

---

## Install

### macOS / Linux

```bash
git clone https://github.com/renanfita/swarm-turbo-skill.git
cd swarm-turbo-skill

mkdir -p ~/.claude/skills/swarm-turbo ~/.claude/agents ~/.claude/workflows
cp -r skills/swarm-turbo/*  ~/.claude/skills/swarm-turbo/
cp    agents/*.md           ~/.claude/agents/
cp    workflows/*.js        ~/.claude/workflows/
```

That is everything. **There is no command file to install** - custom commands were merged into skills, so the skill directory name provides `/swarm-turbo` on its own.

### Windows (PowerShell)

```powershell
git clone https://github.com/renanfita/swarm-turbo-skill.git
cd swarm-turbo-skill

$c = "$env:USERPROFILE\.claude"
New-Item -ItemType Directory -Force -Path "$c\skills\swarm-turbo","$c\agents","$c\workflows" | Out-Null
Copy-Item "skills\swarm-turbo\*" "$c\skills\swarm-turbo\" -Recurse -Force
Copy-Item "agents\*.md"          "$c\agents\"    -Force
Copy-Item "workflows\*.js"       "$c\workflows\" -Force
```

### Project scope instead of user scope

Replace `~/.claude` with `.claude` inside the repository you want it scoped to. Project definitions win over user definitions on a name collision.

If you set `CLAUDE_CONFIG_DIR`, use that path instead of `~/.claude` everywhere above. The discovery scripts honour it.

### As a plugin

The repository is already laid out as a Claude Code plugin (`.claude-plugin/plugin.json`, `skills/`, `agents/`, `workflows/`). Add it as a local marketplace and enable it, and everything installs together.

Two consequences to know before choosing this path:

- Plugin components are **namespaced**: the skill becomes `/swarm-turbo:swarm-turbo`, the subagents become `swarm-turbo:swarm-turbo-recon` and so on, and the workflows become `/swarm-turbo:swarm-audit`. The bare `/swarm-turbo` still invokes the skill unless another command already claims that name.
- For **plugin** subagents, Claude Code ignores the `permissionMode`, `hooks`, `mcpServers` and `skills` frontmatter fields. The three shipped agents only use `tools`, `model`, `effort` and `color`, so they are unaffected - but keep it in mind if you fork them.

Manual copying to `~/.claude` avoids the namespacing and is the path the documentation assumes.

---

## Verify

### 1. Skill loaded and invocable

Start Claude Code and type `/swarm-turbo`. Autocomplete should offer it with the hint `[what to analyze, and how deep]`. Skills reload within a session, so you do not need a restart after editing files.

The command name comes from the **directory**, not from the frontmatter `name` - for a personal or project skill, `name` is only a display label. If `/swarm-turbo` does not appear, the directory is not named `swarm-turbo` or it is not under a `skills/` path Claude Code loads.

### 2. Discovery runs - this is the important one

```bash
# Windows
powershell -NoProfile -File "$env:USERPROFILE\.claude\skills\swarm-turbo\scripts\discover-agents.ps1"

# macOS / Linux
bash ~/.claude/skills/swarm-turbo/scripts/discover-agents.sh
```

Expect a five-column TSV followed by a summary:

```
# agent   model   scope   subagent_type to use   sources
...
# 89 distinct agents across 138 addressable ids (0 project, 3 user, 135 plugin)
# ambiguous names - ALWAYS use the scoped id for these:
#   code-reviewer -> comprehensive-review:code-reviewer, feature-dev:code-reviewer, ...
# disabled plugins (their agents are NOT available): swarm-hype@local
```

The three `swarm-turbo-*` agents must appear with scope `user` (or `project`). If they do not, they were not copied to the right directory.

`-Json` on the PowerShell variant emits the same data as JSON, for scripting.

### 3. Workflows registered

```
/workflows
```

`swarm-audit`, `swarm-review` and `swarm-migrate` should be listed. If they are not, the `.js` files are not in `~/.claude/workflows/` — or workflows are disabled (see Troubleshooting).

### 4. End-to-end smoke test

Run the cheapest possible real swarm:

```
> Run /swarm-audit with args { scope: "src/**/*.ts", issue: "unhandled promise rejections", maxFiles: 3, votes: 1 }
```

Three files, one verifier each. If it returns a report - or an honest "no findings survived verification" - the whole chain works.

---

## Configuration

Nothing is required. These are the knobs that exist, all real, all optional.

### Concurrency and spawn limits

`~/.claude/settings.json`:

```json
{
  "env": {
    "CLAUDE_CODE_MAX_CONCURRENT_SUBAGENTS": "20",
    "CLAUDE_CODE_MAX_SUBAGENTS_PER_SESSION": "200",
    "CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH": "3"
  }
}
```

Those are the defaults, shown so you can see what you are changing. Set the depth to `1` to turn nesting off entirely.

### Workflow size guideline

Advice Claude follows when writing a dynamic workflow, not a cap:

```json
{ "workflowSizeGuideline": "medium" }
```

`small` aims for fewer than 5 agents, `medium` fewer than 15 (the default), `large` fewer than 50, `unrestricted` lets Claude size it to the task.

### Model routing

`CLAUDE_CODE_SUBAGENT_MODEL` overrides every per-agent and per-call model choice. Useful for a cheap dry run, surprising if you forget you set it.

### Turning workflows off

```json
{ "disableWorkflows": true }
```

Or `CLAUDE_CODE_DISABLE_WORKFLOWS=1`, or the **Dynamic workflows** toggle in `/config`. With workflows off, `/swarm-audit` and friends are unavailable and the skill falls back to direct `Agent` fan-out.

---

## Troubleshooting

### "Agent type not found"

Almost always a scoped-id problem. Run discovery and use **column 4**, not column 1. `code-reviewer` alone is ambiguous across eight plugins; `feature-dev:code-reviewer` is not.

If the agent is missing from discovery entirely, its plugin is disabled. Check `enabledPlugins` in `~/.claude/settings.json` — a plugin set to `false` still has its files on disk, which is exactly the trap that discovery exists to close.

### Discovery lists no plugin agents

**POSIX:** `jq` is missing. Install it, or run the PowerShell script.
**Both:** you have no `enabledPlugins` entries, or the plugin cache lives somewhere the script does not check. It looks under `plugins/marketplaces/<market>/plugins/<name>`, `plugins/marketplaces/<market>/<name>`, `plugins/cache/<market>/plugins/<name>`, `plugins/<market>/<name>` and `plugins/local/<name>`.

### Discovery lists the same agent twice

Fixed in v4.0. If you still see it, you are running an older copy of the script — the current one skips the project scan when `$PWD/.claude/agents` resolves to the same directory as the user scope, which happens when you launch Claude Code from your home directory.

### `/swarm-audit` is not in the slash menu

Workflows are disabled, the Claude Code version is below v2.1.154, or the `.js` files are not in a `workflows/` directory that Claude Code loads. Project location is `.claude/workflows/`, personal is `~/.claude/workflows/`.

### A workflow returns immediately with an `error` field

The syntax check failed and the run never started. Read the `error` value. The usual causes, all enforced statically:

- `meta` is not the first statement, or is not a pure literal (no variables, calls, spreads or template interpolation)
- `Date.now()`, `Math.random()` or argless `new Date()` appear anywhere — they break resume
- TypeScript syntax; workflow scripts are plain JavaScript

### A workflow reports fewer files than it scanned

Expected and deliberate for `/swarm-audit`: it derives a file cap from the 1000-agent-per-run limit and logs the reduction. Lower `votes` or `maxPerFile` to raise the cap.

### "Concurrent subagent limit reached"

You hit 20 running subagents. The error tells Claude not to retry; the skill queues the rest into a second wave. Raise `CLAUDE_CODE_MAX_CONCURRENT_SUBAGENTS` if your machine can take it.

### A run is more expensive than expected

Check `/model`, then check how many of your roster default to opus. 21 of the 86 plugin agents in the reference snapshot do. Route the fan-out to `sonnet` or `haiku` and keep `opus` for verification and synthesis.

---

## Update

```bash
cd swarm-turbo-skill && git pull
cp -r skills/swarm-turbo/* ~/.claude/skills/swarm-turbo/
cp agents/*.md ~/.claude/agents/
cp workflows/*.js ~/.claude/workflows/
```

Upgrading from v3 replaces the six flat reference files with `references/`. Delete the old ones so stale rules cannot be read, and drop the v3 command file if you installed it - the skill shadows it:

```bash
cd ~/.claude/skills/swarm-turbo
rm -f agent-matrix.md domain-router.md optimization-guide.md orchestration-patterns.md security-protocols.md synthesis-engine.md
rm -f ~/.claude/commands/swarm-turbo.md
```

v3 remains available at the `v3.0.0` tag.

---

## Uninstall

```bash
rm -rf ~/.claude/skills/swarm-turbo
rm -f  ~/.claude/agents/swarm-turbo-*.md
rm -f  ~/.claude/workflows/swarm-{audit,review,migrate}.js
```

Plugins you enabled for it are independent and stay enabled.
