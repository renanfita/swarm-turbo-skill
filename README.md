# Swarm Turbo - Advanced Multi-Agent Orchestration System

> **Next-generation multi-agent execution with 36+ specialized agents, intelligent routing, and hierarchical coordination**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Claude Code](https://img.shields.io/badge/Claude%20Code-Compatible-green.svg)](https://claude.ai/claude-code)
[![Version](https://img.shields.io/badge/version-3.0.0-orange.svg)](CHANGELOG.md)
[![Agents](https://img.shields.io/badge/agents-36%2B-purple.svg)](#agent-types)

---

## Overview

**Swarm Turbo** is an advanced multi-agent orchestration system that leverages **36+ specialized agents** from 24 globally installed plugins. It implements intelligent domain routing, hierarchical swarm patterns, security-first protocols, and adaptive synthesis for maximum efficiency and quality.

### Key Improvements Over Swarm Mode v2

| Feature | Swarm Mode v2 | Swarm Turbo v3 |
|---------|---------------|----------------|
| **Available Agents** | 4 core agents | 36+ specialized agents |
| **Max Parallel** | 5 agents | 8 agents |
| **Domains** | 4 (dev, infra, security, core) | 6 (+ languages, AI/ML) |
| **Orchestration** | Parallel only | Single, Parallel, Hierarchical, Adaptive, Mesh |
| **Security** | Manual inclusion | Automatic + veto power |
| **Routing** | Keyword-based | AI-powered intelligent routing |
| **Synthesis** | Basic merge | Advanced correlation + conflict resolution |

---

## Quick Start

### Installation

```bash
# Copy to your project
cp -r skills/swarm-turbo .claude/skills/
# or .agent/skills/ depending on your setup
```

### Usage

```bash
/swarm-turbo [task description]
```

### Examples

```bash
# Security audit with automatic agent selection
/swarm-turbo comprehensive security audit of the authentication module

# Multi-language code review
/swarm-turbo analyze code quality across the entire TypeScript and Python codebase

# Infrastructure review
/swarm-turbo review kubernetes configurations and deployment strategy

# Full stack feature analysis
/swarm-turbo review the new user dashboard feature

# AI/ML system audit
/swarm-turbo analyze LLM integration and context management
```

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        SWARM TURBO ARCHITECTURE                         │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│   [User Request]                                                        │
│         ↓                                                               │
│   ┌─────────────────────────────────────────────────────────────────┐   │
│   │  DOMAIN ROUTER - Intelligent request analysis & agent selection │   │
│   │  • Keyword analysis                                             │   │
│   │  • File pattern detection                                       │   │
│   │  • Language detection                                           │   │
│   │  • Security requirement detection                               │   │
│   └─────────────────────────────────────────────────────────────────┘   │
│         ↓                                                               │
│   ┌─────────────────────────────────────────────────────────────────┐   │
│   │  ORCHESTRATOR - Hierarchical swarm coordination                 │   │
│   │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐           │   │
│   │  │ Primary  │ │Secondary │ │ Tertiary │ │Validation│           │   │
│   │  │  Swarm   │ │  Swarm   │ │  Swarm   │ │  Swarm   │           │   │
│   │  └──────────┘ └──────────┘ └──────────┘ └──────────┘           │   │
│   └─────────────────────────────────────────────────────────────────┘   │
│         ↓                                                               │
│   ┌─────────────────────────────────────────────────────────────────┐   │
│   │  SYNTHESIS ENGINE - Multi-stage conflict resolution & merging   │   │
│   │  • Deduplication                                                │   │
│   │  • Cross-domain correlation                                     │   │
│   │  • Conflict resolution                                          │   │
│   │  • Priority ranking                                             │   │
│   └─────────────────────────────────────────────────────────────────┘   │
│         ↓                                                               │
│   [Unified Report with Action Items]                                    │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## Agent Categories (36+ Agents)

### Core Agents (Claude Code Native - 4)
| Agent | Role |
|-------|------|
| `Explore` | Fast codebase scanning, file discovery |
| `Plan` | Architecture design, implementation strategy |
| `Bash` | Command execution, testing, builds |
| `general-purpose` | Deep analysis, transforms into specialists |

### Development Agents (6)
| Agent | Plugin | Specialty |
|-------|--------|-----------|
| `debug-strategist` | debugging-toolkit | Root cause analysis |
| `backend-architect` | backend-development | System design, API architecture |
| `api-developer` | backend-development | REST/GraphQL implementation |
| `frontend-developer` | frontend-mobile-development | React, Vue, UI components |
| `mobile-developer` | frontend-mobile-development | iOS, Android, React Native |
| `cross-platform-architect` | multi-platform-apps | Electron, Tauri, cross-platform |

### Language Specialists (15)
| Agent | Languages/Frameworks |
|-------|---------------------|
| `python-pro` | Python best practices |
| `django-pro` | Django framework |
| `fastapi-pro` | FastAPI, async Python |
| `javascript-pro` | JavaScript, ES6+ |
| `typescript-pro` | TypeScript, type systems |
| `rust-developer` | Rust, memory safety |
| `go-developer` | Go, concurrency |
| `cpp-developer` | C++, performance |
| `java-architect` | Java, enterprise patterns |
| `kotlin-developer` | Kotlin, Android |
| `scala-developer` | Scala, functional JVM |
| `bash-scripter` | Bash, Linux automation |
| `powershell-developer` | PowerShell, Windows |
| `haskell-developer` | Haskell, pure FP |
| `elixir-developer` | Elixir, Phoenix, OTP |
| `embedded-developer` | ARM, embedded systems |

### Infrastructure Agents (8)
| Agent | Specialty |
|-------|-----------|
| `deployment-engineer` | Deployment patterns |
| `validation-specialist` | Pre-deployment checks |
| `kubernetes-architect` | K8s, Helm, operators |
| `aws-architect` | AWS services, CDK |
| `azure-architect` | Azure, ARM templates |
| `gcp-architect` | GCP, Terraform |
| `cicd-engineer` | GitHub Actions, pipelines |

### Security Agents (4)
| Agent | Specialty |
|-------|-----------|
| `sast-analyst` | Static analysis, vulnerabilities |
| `compliance-auditor` | OWASP, SOC2, GDPR |
| `api-security-expert` | API security, auth |
| `frontend-security-expert` | XSS, CSRF, client security |

### AI/ML Agents (4)
| Agent | Specialty |
|-------|-----------|
| `llm-developer` | LLM integration, prompts |
| `agent-coordinator` | Multi-agent systems |
| `context-optimizer` | Context windows, chunking |
| `mlops-engineer` | ML pipelines, deployment |

---

## Orchestration Modes

| Mode | When to Use | Max Agents |
|------|-------------|------------|
| **SINGLE** | Focused task, single domain | 1 |
| **PARALLEL** | Multi-domain analysis (default swarm) | 8 |
| **HIERARCHICAL** | Complex enterprise audits, phased analysis | 3 waves × 4 |
| **ADAPTIVE** | Unknown codebase, exploratory analysis | Dynamic |
| **MESH** | High-stakes with cross-validation | 4-6 |

---

## Intelligent Domain Routing

Swarm Turbo automatically detects domains and selects optimal agents based on:

### 1. Keyword Analysis
```
SECURITY: auth, jwt, password, token, csrf, xss, injection, vulnerability
BACKEND: api, endpoint, router, trpc, service, middleware, server
FRONTEND: react, vue, component, ui, state, hooks, render
LANGUAGES: Auto-detected from file extensions and content
INFRASTRUCTURE: kubernetes, k8s, aws, azure, gcp, docker, helm
AI/ML: llm, gpt, claude, agent, context, training, inference
```

### 2. File Pattern Detection
```
server/, backend/, api/ → Backend agents
client/, frontend/, web/ → Frontend agents
k8s/, terraform/, infra/ → Infrastructure agents
auth/, security/ → Security agents (mandatory)
ml/, models/, ai/ → AI/ML agents
```

### 3. Language Detection
```
.ts/.tsx → typescript-pro
.py → python-pro (+ django-pro/fastapi-pro if detected)
.rs → rust-developer
.go → go-developer
.java/.kt/.scala → JVM specialists
```

---

## Security-First Protocols

### Automatic Security Agent Inclusion

Security agents are **automatically included** when the scope touches:
- Authentication/authorization code (`*/auth/*`, `*/login*`)
- User input handling
- Database queries
- File operations
- Sensitive data (`*.env*`, `*/secrets/*`)

### Security Veto Power

Security agents can **veto** other recommendations if they introduce vulnerabilities:

```
❌ "Disable CSRF for simplicity" → VETOED
✅ Alternative: "Implement CSRF tokens properly"

❌ "Use localStorage for tokens" → VETOED
✅ Alternative: "Use httpOnly cookies"
```

---

## Swarm Patterns

### Pattern: Full Stack Audit (8 agents)
```bash
PARALLEL DISPATCH:
├── Explore: "Map codebase structure"
├── sast-analyst: "Scan for vulnerabilities"
├── api-security-expert: "Review API security"
├── backend-architect: "Analyze backend design"
├── frontend-developer: "Review frontend code"
├── typescript-pro: "Type safety analysis"
├── compliance-auditor: "Check compliance"
└── cicd-engineer: "Review CI/CD security"
```

### Pattern: Hierarchical Enterprise Audit
```bash
WAVE 1 (Discovery):
├── Explore: "Full codebase map"
└── Plan: "Architecture analysis"

WAVE 2 (Deep Analysis - informed by Wave 1):
├── sast-analyst: "Security (focused on critical paths)"
├── backend-architect: "Backend (focused on core services)"
├── frontend-developer: "Frontend (focused on user flows)"
└── compliance-auditor: "Compliance (focused on data handling)"

WAVE 3 (Validation):
├── Bash: "Run all tests"
└── validation-specialist: "Verify findings"
```

### Pattern: Multi-Language Project
```bash
ADAPTIVE:
1. Explore: "Identify all languages in use"

PARALLEL (language specialists for each detected):
├── typescript-pro: "TypeScript code"
├── python-pro: "Python code"
├── rust-developer: "Rust code"
└── sast-analyst: "Cross-language security"
```

---

## Advanced Synthesis Engine

The synthesis engine performs 7 stages:

```
STAGE 1: COLLECT       → Gather all agent outputs
STAGE 2: NORMALIZE     → Convert to unified finding format
STAGE 3: DEDUPLICATE   → Remove redundant findings
STAGE 4: CORRELATE     → Link related findings across domains
STAGE 5: CONFLICT      → Detect and resolve conflicts
STAGE 6: PRIORITIZE    → Rank by severity and impact
STAGE 7: PRESENT       → Generate unified report
```

### Cross-Domain Correlation

Findings are automatically correlated across domains:

```
Security: "Missing input validation in auth.ts:45"
Backend: "User input passed directly to DB in auth.ts:52"
→ Correlation: Both stem from lack of validation
→ Grouped as: "Input Validation Vulnerability Chain"
```

### Conflict Resolution

Conflicts are resolved using a priority hierarchy:

```
RULE 1: SECURITY ALWAYS WINS
RULE 2: MORE RESTRICTIVE WINS (for limits/thresholds)
RULE 3: HIGHER SEVERITY WINS
RULE 4: MAJORITY WINS (3+ agents agree)
RULE 5: ESCALATE TO USER (for architectural conflicts)
```

---

## Output Format

```markdown
## Swarm Turbo Report

**Mode:** PARALLEL | **Agents:** 5 | **Duration:** Parallel execution
**Findings:** 15 total | **Critical:** 2 | **High:** 5 | **Medium:** 8

---

### 🔴 Critical (P0) - Immediate Action Required

1. **[Security]** [server/auth.ts:45](server/auth.ts#L45)
   - **Issue:** SQL injection in user lookup
   - **Impact:** Full database compromise possible
   - **Fix:** Use parameterized queries
   - **Agents:** sast-analyst ✓, api-security-expert ✓

---

### 🟠 High Priority (P1)

| Location | Issue | Domain | Fix |
|----------|-------|--------|-----|
| [api/users.ts:23](api/users.ts#L23) | Missing rate limit | Security | Add rate limiter |

---

### Cross-Domain Correlations

| Finding A | Finding B | Correlation |
|-----------|-----------|-------------|
| SQL injection (auth.ts) | Missing input validation (users.ts) | Same root cause |

---

### Action Items

- [ ] **P0-1:** Fix SQL injection in auth.ts
- [ ] **P1-1:** Add rate limiting to all auth endpoints

---

### Conflicts Resolved

| Conflict | Resolution | Method |
|----------|------------|--------|
| Rate limit value | 50/min | More restrictive |
```

---

## File Structure

```
swarm-turbo-skill/
├── README.md                      # This file
├── LICENSE                        # MIT License
├── CHANGELOG.md                   # Version history
├── INSTALL.md                     # Installation guide
├── CONTRIBUTING.md                # Contribution guidelines
│
├── skills/
│   └── swarm-turbo/
│       ├── SKILL.md                  # Core execution protocol
│       ├── agent-matrix.md           # Complete agent registry (36+)
│       ├── domain-router.md          # Intelligent routing logic
│       ├── orchestration-patterns.md # Advanced orchestration modes
│       ├── synthesis-engine.md       # Multi-stage synthesis
│       ├── security-protocols.md     # Security-first rules
│       └── optimization-guide.md     # Performance tuning
│
└── commands/
    └── swarm-turbo.md             # Command interface
```

---

## Configuration

### Limits

| Setting | Default | Range |
|---------|---------|-------|
| Max Parallel Agents | 8 | 1-8 |
| Token Budget per Agent | ~400 | 150-500 |
| Approval Gate | Required | Always |
| Security Veto | Enabled | Always |

---

## Best Practices

### DO
- Let the Domain Router auto-select agents
- Trust security vetos (they prevent vulnerabilities)
- Use hierarchical mode for enterprise audits
- Review cross-domain correlations (find root causes)
- Use language specialists for multi-language projects

### DON'T
- Skip the approval gate
- Ignore security recommendations
- Deploy more than 8 agents (context overflow)
- Use vague requests (be specific)
- Override security agent selection

---

## Requirements

- **Claude Code CLI** v0.3.0+
- **Installed Plugins:** 24 plugins providing 36+ agents (see plugin list below)

### Required Plugins

**Development (4):**
- debugging-toolkit
- backend-development
- frontend-mobile-development
- multi-platform-apps

**Languages (7):**
- python-development
- javascript-typescript
- systems-programming
- jvm-languages
- shell-scripting
- functional-programming
- arm-cortex-microcontrollers

**Infrastructure (5):**
- deployment-strategies
- deployment-validation
- kubernetes-operations
- cloud-infrastructure
- cicd-automation

**Security (4):**
- security-scanning
- security-compliance
- backend-api-security
- frontend-mobile-security

**AI & ML (4):**
- llm-application-dev
- agent-orchestration
- context-management
- machine-learning-ops

---

## Troubleshooting

### "Agent not found"
- Ensure all required plugins are installed
- Check plugin versions (some agents require specific versions)

### "Too many agents selected"
- Narrow your scope (be more specific)
- Use SINGLE mode for focused tasks

### "Conflicting recommendations"
- Check the Conflicts Resolved section in the report
- Trust the conflict resolution (especially security)

---

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

---

## License

MIT License - see [LICENSE](LICENSE) for details.

---

## Credits

**Created by:** [@renanfita](https://github.com/renanfita)
**Powered by:** [Claude Code](https://claude.ai/claude-code) by Anthropic
**Version:** 3.0.0 (Turbo Release)

---

## Changelog

### v3.0.0 (Turbo Release)
- ✨ Expanded to 36+ specialized agents from 24 plugins
- ✨ Added 5 orchestration modes (Single, Parallel, Hierarchical, Adaptive, Mesh)
- ✨ Intelligent domain routing with AI-powered agent selection
- ✨ Security-first protocols with automatic inclusion and veto power
- ✨ Advanced synthesis with cross-domain correlation
- ✨ Conflict resolution with 5-level hierarchy
- ✨ Support for 15+ programming languages
- ✨ Infrastructure and AI/ML specialized domains
- ⚡ Increased max parallel agents from 5 to 8
- 📚 Comprehensive documentation (7 modules)

---

## Related

- [Swarm Mode v2](https://github.com/renanfita/swarm-mode-skill) - Original multi-agent skill
- [Claude Code Documentation](https://docs.anthropic.com/claude-code)
- [Claude Code Skills](https://github.com/anthropics/claude-code-skills)
