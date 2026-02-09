---
name: swarm-turbo
description: |
  Advanced multi-agent orchestration system with 36+ specialized agents.
  Supports hierarchical swarms, intelligent domain routing, parallel-within-parallel
  execution, security-first protocols, and adaptive synthesis.
allowed-tools: Task, TodoWrite, AskUserQuestion, Read, Glob, Grep, Bash, Write, Edit
version: 3.0.0
author: CliniKai Engineering
---

# Swarm Turbo v3.0 - Advanced Multi-Agent Orchestration

## Overview

Swarm Turbo is a next-generation multi-agent orchestration system that leverages **36+ specialized agents** across 6 domains. It implements hierarchical swarm patterns, intelligent routing, and advanced synthesis for maximum efficiency and quality.

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        SWARM TURBO ARCHITECTURE                         │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│   [User Request]                                                        │
│         ↓                                                               │
│   ┌─────────────────────────────────────────────────────────────────┐   │
│   │  DOMAIN ROUTER - Intelligent request analysis & agent selection │   │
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
│   └─────────────────────────────────────────────────────────────────┘   │
│         ↓                                                               │
│   [Unified Report with Action Items]                                    │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## Quick Reference

| Aspect | Value |
|--------|-------|
| Max Parallel Agents | 8 (expanded from 5) |
| Total Available Agents | 36+ specialized |
| Domains Covered | 6 (Dev, Languages, Infra, Security, AI/ML, Core) |
| Approval Gate | MANDATORY via AskUserQuestion |
| Execution Modes | Single, Hierarchical, Wave, Adaptive |
| Progress Tracking | TodoWrite integration |

---

## Agent Categories (36+ Agents)

### Core Agents (Claude Code Native)
| Agent | Role |
|-------|------|
| `Explore` | Fast codebase scanning, file discovery |
| `Plan` | Architecture design, implementation strategy |
| `Bash` | Command execution, testing, builds |
| `general-purpose` | Deep analysis, transforms into specialists |

### Development Agents (6)
| Agent | Plugin | Specialty |
|-------|--------|-----------|
| `debug-strategist` | debugging-toolkit | Root cause analysis, debugging |
| `backend-architect` | backend-development | System design, API architecture |
| `api-developer` | backend-development | REST/GraphQL implementation |
| `frontend-developer` | frontend-mobile-development | React, Vue, UI components |
| `mobile-developer` | frontend-mobile-development | iOS, Android, React Native |
| `cross-platform-architect` | multi-platform-apps | Electron, Tauri, cross-platform |

### Language Specialists (14)
| Agent | Plugin | Languages |
|-------|--------|-----------|
| `python-pro` | python-development | Python best practices |
| `django-pro` | python-development | Django framework |
| `fastapi-pro` | python-development | FastAPI, async Python |
| `javascript-pro` | javascript-typescript | JavaScript, ES6+ |
| `typescript-pro` | javascript-typescript | TypeScript, type systems |
| `rust-developer` | systems-programming | Rust, memory safety |
| `go-developer` | systems-programming | Go, concurrency |
| `cpp-developer` | systems-programming | C++, performance |
| `java-architect` | jvm-languages | Java, enterprise patterns |
| `kotlin-developer` | jvm-languages | Kotlin, Android |
| `scala-developer` | jvm-languages | Scala, functional JVM |
| `bash-scripter` | shell-scripting | Bash, Linux automation |
| `powershell-developer` | shell-scripting | PowerShell, Windows |
| `haskell-developer` | functional-programming | Haskell, pure FP |
| `elixir-developer` | functional-programming | Elixir, Phoenix, OTP |
| `embedded-developer` | arm-cortex-microcontrollers | ARM, embedded systems |

### Infrastructure Agents (8)
| Agent | Plugin | Specialty |
|-------|--------|-----------|
| `deployment-engineer` | deployment-strategies | Deployment patterns |
| `validation-specialist` | deployment-validation | Pre-deployment checks |
| `kubernetes-architect` | kubernetes-operations | K8s, Helm, operators |
| `aws-architect` | cloud-infrastructure | AWS services, CDK |
| `azure-architect` | cloud-infrastructure | Azure, ARM templates |
| `gcp-architect` | cloud-infrastructure | GCP, Terraform |
| `cicd-engineer` | cicd-automation | GitHub Actions, pipelines |

### Security Agents (4)
| Agent | Plugin | Specialty |
|-------|--------|-----------|
| `sast-analyst` | security-scanning | Static analysis, vulnerabilities |
| `compliance-auditor` | security-compliance | OWASP, SOC2, GDPR |
| `api-security-expert` | backend-api-security | API security, auth |
| `frontend-security-expert` | frontend-mobile-security | XSS, CSRF, client security |

### AI/ML Agents (4)
| Agent | Plugin | Specialty |
|-------|--------|-----------|
| `llm-developer` | llm-application-dev | LLM integration, prompts |
| `agent-coordinator` | agent-orchestration | Multi-agent systems |
| `context-optimizer` | context-management | Context windows, chunking |
| `mlops-engineer` | machine-learning-ops | ML pipelines, deployment |

---

## Execution Protocol

### Phase 1: Domain Detection (Automatic)

Analyze request using expanded keyword matrix:

```
┌─────────────────────────────────────────────────────────────────┐
│  DOMAIN DETECTION MATRIX                                        │
├─────────────────────────────────────────────────────────────────┤
│  DEVELOPMENT                                                    │
│  → debug, error, bug, trace, stack, breakpoint                  │
│  → architecture, design, pattern, component, module             │
│  → api, rest, graphql, endpoint, controller                     │
│  → frontend, react, vue, angular, ui, ux, component             │
│  → mobile, ios, android, react-native, flutter                  │
│  → electron, tauri, desktop, cross-platform                     │
├─────────────────────────────────────────────────────────────────┤
│  LANGUAGES (auto-detect from file extensions & content)         │
│  → .py, python, django, fastapi, flask                          │
│  → .ts, .tsx, typescript, type, interface                       │
│  → .js, .jsx, javascript, node, npm                             │
│  → .rs, rust, cargo, unsafe, lifetime                           │
│  → .go, golang, goroutine, channel                              │
│  → .java, .kt, .scala, jvm, spring, gradle                      │
│  → .sh, .ps1, bash, powershell, script                          │
│  → .hs, haskell, monad, .ex, elixir, phoenix                    │
│  → .c, .cpp, .h, embedded, arm, cortex                          │
├─────────────────────────────────────────────────────────────────┤
│  INFRASTRUCTURE                                                 │
│  → deploy, release, rollback, blue-green, canary                │
│  → kubernetes, k8s, helm, pod, service, ingress                 │
│  → aws, ec2, lambda, s3, cloudfront, cdk                        │
│  → azure, arm, blob, functions                                  │
│  → gcp, compute, cloud-run, bigquery                            │
│  → ci, cd, pipeline, github-actions, jenkins                    │
├─────────────────────────────────────────────────────────────────┤
│  SECURITY                                                       │
│  → vulnerability, cve, sast, dast, scan                         │
│  → compliance, owasp, soc2, gdpr, pci, hipaa                    │
│  → auth, jwt, oauth, session, token, csrf, xss                  │
│  → injection, sqli, sanitize, escape, validate                  │
├─────────────────────────────────────────────────────────────────┤
│  AI/ML                                                          │
│  → llm, gpt, claude, prompt, embedding, vector                  │
│  → agent, orchestration, chain, rag, retrieval                  │
│  → context, token, window, chunk, summarize                     │
│  → ml, model, training, inference, pipeline, mlops              │
└─────────────────────────────────────────────────────────────────┘
```

### Phase 2: Swarm Mode Selection

Based on complexity and domain count:

| Condition | Mode | Description |
|-----------|------|-------------|
| 1 domain, simple | `SINGLE` | One specialist agent |
| 2 domains | `DUAL` | Two specialists parallel |
| 3+ domains | `SWARM` | Multiple specialists parallel |
| Complex + validation | `HIERARCHICAL` | Phased execution |
| Enterprise audit | `WAVE` | Sequential waves of specialists |
| Unknown scope | `ADAPTIVE` | Explore first, then route |

### Phase 3: Proposal Gate (MANDATORY)

```javascript
AskUserQuestion({
  questions: [{
    header: "Swarm Turbo",
    question: `Detected: ${domains.join(', ')}. Deploy ${mode} swarm with ${agentCount} agents?`,
    options: [
      { label: "Deploy (Recommended)", description: agentList },
      { label: "Customize agents", description: "Select specific agents" },
      { label: "Single agent", description: "Use one general-purpose agent" }
    ],
    multiSelect: false
  }]
})
```

**NEVER skip this gate. User must approve before dispatch.**

### Phase 4: Parallel Dispatch

Send ALL Task calls in ONE message for true parallelism:

```
┌─────────────────────────────────────────────────────────────────┐
│  PARALLEL DISPATCH (Single Message)                             │
├─────────────────────────────────────────────────────────────────┤
│  Message {                                                      │
│    Task[1]: subagent_type="Explore", description="map files"    │
│    Task[2]: subagent_type="general-purpose", prompt="security"  │
│    Task[3]: subagent_type="general-purpose", prompt="backend"   │
│    Task[4]: subagent_type="general-purpose", prompt="frontend"  │
│    Task[5]: subagent_type="general-purpose", prompt="database"  │
│  }                                                              │
│                                                                 │
│  → All 5 agents execute SIMULTANEOUSLY                          │
└─────────────────────────────────────────────────────────────────┘
```

### Phase 5: Advanced Synthesis

Multi-stage synthesis with conflict resolution:

```
Stage 1: COLLECT       - Gather all agent outputs
Stage 2: NORMALIZE     - Convert to unified finding format
Stage 3: DEDUPLICATE   - Remove redundant findings
Stage 4: CONFLICT      - Detect and resolve conflicts
Stage 5: PRIORITIZE    - Rank by severity and impact
Stage 6: CORRELATE     - Link related findings across domains
Stage 7: PRESENT       - Generate unified report
```

---

## Swarm Patterns

### Pattern A: Full Stack Audit (8 agents)

```
PARALLEL DISPATCH:
├── Explore: "Map codebase structure"
├── sast-analyst: "Scan for vulnerabilities"
├── api-security-expert: "Review API security"
├── backend-architect: "Analyze backend design"
├── frontend-developer: "Review frontend code"
├── typescript-pro: "Type safety analysis"
├── compliance-auditor: "Check compliance"
└── cicd-engineer: "Review CI/CD security"

SYNTHESIS: Cross-domain correlation
```

### Pattern B: Language-Specific Deep Dive (4-6 agents)

```
PARALLEL DISPATCH (for TypeScript project):
├── Explore: "Find all .ts/.tsx files"
├── typescript-pro: "Type system analysis"
├── javascript-pro: "Runtime patterns"
├── frontend-developer: "Component review"
└── sast-analyst: "Security scan"

SYNTHESIS: Language-focused report
```

### Pattern C: Infrastructure Audit (6 agents)

```
PARALLEL DISPATCH:
├── Explore: "Find infra configs"
├── kubernetes-architect: "K8s review"
├── aws-architect: "AWS resources"
├── cicd-engineer: "Pipeline analysis"
├── deployment-engineer: "Deployment patterns"
└── validation-specialist: "Pre-deploy checks"

SYNTHESIS: Infrastructure health report
```

### Pattern D: Security Comprehensive (5 agents)

```
PARALLEL DISPATCH:
├── sast-analyst: "Static analysis"
├── api-security-expert: "API vulnerabilities"
├── frontend-security-expert: "Client-side security"
├── compliance-auditor: "Compliance check"
└── Bash: "Run security scans"

SYNTHESIS: Security assessment report
```

### Pattern E: Debug Investigation (4 agents)

```
PARALLEL DISPATCH:
├── Explore: "Find related files"
├── debug-strategist: "Root cause analysis"
├── [language-specialist]: "Language-specific debug"
└── Bash: "Run tests, check logs"

SYNTHESIS: Bug report with fix recommendations
```

### Pattern F: AI/ML System Review (4 agents)

```
PARALLEL DISPATCH:
├── llm-developer: "LLM integration review"
├── agent-coordinator: "Multi-agent patterns"
├── context-optimizer: "Context efficiency"
└── mlops-engineer: "ML pipeline review"

SYNTHESIS: AI system health report
```

### Pattern G: Hierarchical (Enterprise)

```
WAVE 1 (Discovery):
├── Explore: "Full codebase map"
└── Plan: "Architecture analysis"

[Wait for results]

WAVE 2 (Deep Analysis - uses Wave 1 context):
├── sast-analyst: "Security (focused on critical paths)"
├── backend-architect: "Backend (focused on core services)"
├── frontend-developer: "Frontend (focused on user flows)"
└── compliance-auditor: "Compliance (focused on data handling)"

[Wait for results]

WAVE 3 (Validation):
├── Bash: "Run all tests"
└── validation-specialist: "Verify findings"

SYNTHESIS: Enterprise audit report
```

---

## Output Templates

### During Execution

```markdown
## Swarm Turbo Status

**Mode:** SWARM | **Agents:** 5 | **Domain:** Full Stack

| # | Agent | Role | Status | Findings |
|---|-------|------|--------|----------|
| 1 | Task-1 | Explorer | ✅ Done | 47 files mapped |
| 2 | Task-2 | sast-analyst | 🔄 Running | — |
| 3 | Task-3 | backend-architect | 🔄 Running | — |
| 4 | Task-4 | frontend-developer | ✅ Done | 3 findings |
| 5 | Task-5 | typescript-pro | ✅ Done | 5 findings |

Progress: ███████████░░░░░░░░░ 60%
```

### Final Report

```markdown
## Swarm Turbo Report

**Mode:** SWARM | **Agents:** 5 | **Duration:** Parallel execution
**Findings:** 15 total | **Critical:** 2 | **High:** 5 | **Medium:** 8

---

### 🔴 Critical (P0) - Immediate Action Required

1. **[Security]** [server/auth.ts:45](server/auth.ts#L45)
   - **Issue:** SQL injection in user lookup
   - **Impact:** Full database compromise possible
   - **Fix:** Use parameterized queries
   - **Agents:** sast-analyst ✓, api-security-expert ✓

2. **[Security]** [server/upload.ts:78](server/upload.ts#L78)
   - **Issue:** Path traversal in file upload
   - **Impact:** Arbitrary file read/write
   - **Fix:** Sanitize and validate file paths
   - **Agents:** sast-analyst ✓

---

### 🟠 High Priority (P1)

| Location | Issue | Domain | Fix |
|----------|-------|--------|-----|
| [api/users.ts:23](api/users.ts#L23) | Missing rate limit | Security | Add rate limiter |
| [Login.tsx:56](Login.tsx#L56) | Password in state | Frontend | Use refs |
| [schema.ts:89](schema.ts#L89) | Missing index | Database | Add composite index |

---

### 🟡 Medium Priority (P2)

[Summary table of medium findings]

---

### Cross-Domain Correlations

| Finding A | Finding B | Correlation |
|-----------|-----------|-------------|
| SQL injection (auth.ts) | Missing input validation (users.ts) | Same root cause |
| Rate limit missing | No CSRF protection | Combined attack vector |

---

### Action Items

- [ ] **P0-1:** Fix SQL injection in auth.ts
- [ ] **P0-2:** Fix path traversal in upload.ts
- [ ] **P1-1:** Add rate limiting to all auth endpoints
- [ ] **P1-2:** Implement proper password handling
- [ ] **P1-3:** Add database indexes

---

### Files Analyzed

<details>
<summary>47 files across 6 directories</summary>

- [server/auth/](server/auth/) (8 files)
- [server/api/](server/api/) (12 files)
- [client/src/](client/src/) (20 files)
- [drizzle/](drizzle/) (7 files)

</details>

---

### Conflicts Resolved

| Conflict | Resolution | Method |
|----------|------------|--------|
| Auth approach | JWT + httpOnly | Security priority |
| Rate limit value | 50/min | More restrictive |

---

*Generated by Swarm Turbo v3.0*
```

---

## Security-First Protocols

### Mandatory Security Agent

For ANY swarm that touches:
- Authentication/authorization code
- User input handling
- Database queries
- File operations
- External API calls

**ALWAYS include at least one security agent.**

### Security Veto Power

Security agents can VETO other agent recommendations if they introduce vulnerabilities:

```
IF security_agent.flags(recommendation) == INSECURE
THEN reject(recommendation)
AND log("Security veto: {reason}")
AND suggest_secure_alternative()
```

### Sensitive Data Handling

Agents MUST NOT:
- Include actual secrets in reports
- Log sensitive user data
- Expose internal paths unnecessarily

---

## Token Optimization

### Budget Allocation

| Component | Max Tokens |
|-----------|------------|
| Pre-dispatch context | 150 per agent |
| Agent output | 400 per agent |
| Synthesis overhead | 500 total |
| **8-agent swarm total** | ~5000 tokens |

### Compression Rules

1. **Tables over prose** - Use markdown tables
2. **File references** - `file:line` not full paths
3. **Severity codes** - P0/P1/P2 not verbose descriptions
4. **Filter low-value** - Only P0-P2 in main report

---

## Usage Examples

### Basic
```
/swarm-turbo review the authentication module
```

### With Domain Hint
```
/swarm-turbo security audit of server/api
```

### Enterprise Mode
```
/swarm-turbo comprehensive enterprise audit --hierarchical
```

### Language-Specific
```
/swarm-turbo typescript deep dive on client/src
```

---

## Related Documents

- [Agent Matrix](./agent-matrix.md) - Complete agent registry
- [Orchestration Patterns](./orchestration-patterns.md) - Advanced patterns
- [Domain Router](./domain-router.md) - Routing logic
- [Synthesis Engine](./synthesis-engine.md) - Merge protocols
- [Security Protocols](./security-protocols.md) - Security-first rules
- [Optimization Guide](./optimization-guide.md) - Performance tuning

---

## Changelog

### v3.0.0 (Turbo Release)
- Expanded to 36+ specialized agents
- Added hierarchical swarm patterns
- Implemented wave execution mode
- Enhanced domain detection matrix
- Added cross-domain correlation
- Security veto power
- Improved synthesis engine
- Token optimization for larger swarms
