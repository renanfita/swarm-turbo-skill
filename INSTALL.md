# Installation Guide - Swarm Turbo v3.0

## Prerequisites

Before installing Swarm Turbo, ensure you have:

1. **Claude Code CLI** v0.3.0 or later
2. **All required plugins** installed (24 plugins)

---

## Plugin Installation

Swarm Turbo requires 24 plugins to access all 36+ specialized agents.

### Quick Install (All Plugins)

```bash
# Development
claude plugin install debugging-toolkit backend-development frontend-mobile-development multi-platform-apps

# Languages
claude plugin install python-development javascript-typescript systems-programming jvm-languages shell-scripting functional-programming arm-cortex-microcontrollers

# Infrastructure
claude plugin install deployment-strategies deployment-validation kubernetes-operations cloud-infrastructure cicd-automation

# Security
claude plugin install security-scanning security-compliance backend-api-security frontend-mobile-security

# AI & ML
claude plugin install llm-application-dev agent-orchestration context-management machine-learning-ops
```

### Verify Plugin Installation

```bash
claude plugin list
```

You should see all 24 plugins listed as installed.

---

## Swarm Turbo Installation

### Option 1: Direct Copy (Recommended)

1. Download or clone this repository
2. Copy the skill files to your project:

```bash
# For Claude Code (project-specific)
cp -r skills/swarm-turbo /path/to/your/project/.claude/skills/

# OR for Agent SDK (project-specific)
cp -r skills/swarm-turbo /path/to/your/project/.agent/skills/

# OR for global installation (all projects)
cp -r skills/swarm-turbo ~/.claude/skills/
```

### Option 2: Clone Directly

```bash
# For Claude Code (project-specific)
cd /path/to/your/project/.claude/skills/
git clone https://github.com/renanfita/swarm-turbo-skill.git swarm-turbo

# OR for Agent SDK (project-specific)
cd /path/to/your/project/.agent/skills/
git clone https://github.com/renanfita/swarm-turbo-skill.git swarm-turbo
```

### Option 3: Install from Registry (if available)

```bash
claude skill install swarm-turbo
```

---

## Verification

### Check Installation

```bash
# List installed skills
claude skill list

# You should see:
# - swarm-turbo (v3.0.0)
```

### Test the Skill

```bash
# Simple test
/swarm-turbo review the README.md file

# Should propose deploying 1-2 agents for analysis
```

---

## Configuration

### Default Configuration

Swarm Turbo works out of the box with sensible defaults:

```yaml
max_parallel_agents: 8
token_budget_per_agent: 400
approval_gate: required
security_veto: enabled
auto_security_inclusion: true
```

### Custom Configuration (Optional)

Create `.claude/swarm-turbo-config.yml` in your project:

```yaml
# Swarm Turbo Configuration
settings:
  max_parallel_agents: 6          # Reduce if you experience context issues
  token_budget_per_agent: 300     # Reduce for faster, more concise output
  approval_gate: required         # Never disable
  security_veto: enabled          # Never disable
  auto_security_inclusion: true   # Recommended: always enabled

  # Domain weights (optional fine-tuning)
  domain_weights:
    security: 1.5                 # Boost security domain detection
    performance: 1.0
    reliability: 1.0
```

---

## Troubleshooting

### Issue: "Skill not found"

**Solution:**
```bash
# Verify skill directory exists
ls ~/.claude/skills/swarm-turbo
# or
ls /path/to/project/.claude/skills/swarm-turbo

# Ensure SKILL.md is present
ls ~/.claude/skills/swarm-turbo/SKILL.md
```

### Issue: "Agent not available"

**Solution:**
```bash
# Verify all plugins are installed
claude plugin list | grep -E "(debugging|backend|frontend|python|javascript|systems|jvm|shell|functional|arm|deployment|validation|kubernetes|cloud|cicd|security|compliance|api-security|frontend-security|llm|agent-orchestration|context|mlops)"

# Install missing plugins
claude plugin install <plugin-name>
```

### Issue: "Too many agents selected"

**Solution:**
- Narrow your scope (be more specific in your request)
- The skill will automatically limit to 8 agents, but a more specific request yields better results

### Issue: "Context overflow"

**Solution:**
```yaml
# Reduce max_parallel_agents in config
max_parallel_agents: 5

# Or reduce token budget
token_budget_per_agent: 300
```

---

## Updating

### Update Swarm Turbo

```bash
# If installed via git
cd ~/.claude/skills/swarm-turbo
git pull

# If installed via copy, re-copy the files
cp -r skills/swarm-turbo ~/.claude/skills/
```

### Update Plugins

```bash
# Update all plugins
claude plugin update

# Or update specific plugins
claude plugin update <plugin-name>
```

---

## Uninstallation

```bash
# Remove skill
rm -rf ~/.claude/skills/swarm-turbo
# or
rm -rf /path/to/project/.claude/skills/swarm-turbo

# Optionally remove plugins (if not used elsewhere)
claude plugin uninstall <plugin-name>
```

---

## Support

- **Issues:** https://github.com/renanfita/swarm-turbo-skill/issues
- **Documentation:** https://github.com/renanfita/swarm-turbo-skill
- **Claude Code Docs:** https://docs.anthropic.com/claude-code
