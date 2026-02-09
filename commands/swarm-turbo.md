# /swarm-turbo - Advanced Multi-Agent Orchestration

Deploy 36+ specialized agents with intelligent routing, hierarchical coordination, and security-first protocols.

## Usage

```
/swarm-turbo [task description]
```

## Examples

```bash
# Security audit (auto-selects security agents)
/swarm-turbo comprehensive security audit of the authentication module

# Multi-language code review (auto-detects languages)
/swarm-turbo analyze code quality across the entire codebase

# Infrastructure review (K8s, cloud, CI/CD)
/swarm-turbo review kubernetes configurations and deployment strategy

# Full stack feature (frontend + backend + security)
/swarm-turbo review the new user dashboard feature

# AI/ML system audit (LLM, agents, context, MLOps)
/swarm-turbo analyze LLM integration and context management

# Debug investigation (root cause analysis)
/swarm-turbo investigate the login timeout bug

# Performance optimization
/swarm-turbo find performance bottlenecks in the API

# Language-specific deep dive
/swarm-turbo TypeScript type safety analysis
```

## How It Works

```
┌────────────────────────────────────────────────────────┐
│  SWARM TURBO EXECUTION FLOW                            │
├────────────────────────────────────────────────────────┤
│                                                        │
│  1. DOMAIN ROUTER                                      │
│     └── Intelligent analysis of request & codebase    │
│         • Keywords, file patterns, language detection  │
│         • Security requirement detection               │
│         • Agent selection (up to 8)                    │
│                                                        │
│  2. ORCHESTRATION                                      │
│     └── Select execution mode                          │
│         • SINGLE: 1 agent, focused task               │
│         • PARALLEL: 2-8 agents, multi-domain          │
│         • HIERARCHICAL: Multi-wave with context       │
│         • ADAPTIVE: Explore then dynamically select   │
│         • MESH: Cross-validation mode                 │
│                                                        │
│  3. APPROVAL GATE (MANDATORY)                          │
│     └── User confirms agent selection                  │
│                                                        │
│  4. PARALLEL EXECUTION                                 │
│     └── All agents run simultaneously                  │
│                                                        │
│  5. SYNTHESIS                                          │
│     └── 7-stage pipeline:                              │
│         • Collect, Normalize, Deduplicate              │
│         • Correlate, Resolve Conflicts                 │
│         • Prioritize, Present                          │
│                                                        │
│  6. UNIFIED REPORT                                     │
│     └── Actionable findings with cross-domain insights │
│                                                        │
└────────────────────────────────────────────────────────┘
```

## Key Features

### 36+ Specialized Agents

- **Languages:** Python, TypeScript, JavaScript, Rust, Go, C++, Java, Kotlin, Scala, Bash, PowerShell, Haskell, Elixir, Django, FastAPI
- **Development:** debug-strategist, backend-architect, api-developer, frontend-developer, mobile-developer, cross-platform-architect
- **Infrastructure:** deployment-engineer, kubernetes-architect, aws/azure/gcp-architect, cicd-engineer, validation-specialist
- **Security:** sast-analyst, compliance-auditor, api-security-expert, frontend-security-expert
- **AI/ML:** llm-developer, agent-coordinator, context-optimizer, mlops-engineer

### Intelligent Routing

- Automatic domain detection
- Language-specific specialist selection
- Mandatory security agent for sensitive code
- Git context awareness
- Project structure inference

### Security-First

- Auto-include security agents when needed
- Security veto power (can reject insecure recommendations)
- Sensitive data protection
- OWASP Top 10 methodology
- Compliance checks (GDPR, SOC2, HIPAA)

### Advanced Synthesis

- Cross-domain correlation (link related findings)
- Conflict resolution (5-level hierarchy)
- Semantic deduplication
- Attack chain detection
- Priority ranking

## Agent Selection Examples

### Security Audit Request
```
/swarm-turbo security audit of server/auth
```
**Selected agents:** sast-analyst, api-security-expert, compliance-auditor, Explore

### Multi-Language Project
```
/swarm-turbo code review
```
**Detected:** TypeScript, Python
**Selected:** typescript-pro, python-pro, sast-analyst, Explore

### Infrastructure Review
```
/swarm-turbo review k8s deployment
```
**Selected:** kubernetes-architect, cicd-engineer, validation-specialist, sast-analyst

### AI/ML System
```
/swarm-turbo analyze LLM integration
```
**Selected:** llm-developer, agent-coordinator, context-optimizer, sast-analyst

## Protocol Documentation

Full documentation available in:
- `@swarm-turbo/SKILL.md` - Core execution protocol
- `@swarm-turbo/agent-matrix.md` - Complete agent registry
- `@swarm-turbo/domain-router.md` - Routing logic
- `@swarm-turbo/orchestration-patterns.md` - Orchestration modes
- `@swarm-turbo/synthesis-engine.md` - Synthesis logic
- `@swarm-turbo/security-protocols.md` - Security-first rules
- `@swarm-turbo/optimization-guide.md` - Performance tuning

## Requirements

- **Claude Code CLI** v0.3.0+
- **24 plugins** installed (see README for full list)

## Version

Swarm Turbo v3.0.0 (Turbo Release)

---

*Powered by Claude Code · Created by @renanfita*
