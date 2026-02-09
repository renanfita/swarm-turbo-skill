# Domain Router v3.0 - Intelligent Request Analysis

> **Smart routing of requests to optimal agent combinations**

---

## Overview

The Domain Router analyzes user requests and codebase signals to automatically select the best agents for the task. It uses multi-dimensional analysis including keywords, file patterns, and context inference.

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        DOMAIN ROUTER                                    │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  INPUT ANALYSIS                                                         │
│  ├── Request Keywords → Domain signals                                  │
│  ├── File Patterns → Language/framework detection                       │
│  ├── Git Context → Changed files, commit history                        │
│  └── Project Structure → Architecture inference                         │
│                                                                         │
│  ROUTING DECISION                                                       │
│  ├── Primary domain(s)                                                  │
│  ├── Secondary domain(s)                                                │
│  ├── Language specialists                                               │
│  └── Mandatory agents (security for sensitive code)                     │
│                                                                         │
│  OUTPUT: Agent selection + orchestration pattern                        │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## Domain Detection Matrix

### Development Domain

| Subdomain | Keywords | Agents Selected |
|-----------|----------|-----------------|
| **Debugging** | debug, error, bug, trace, stack, breakpoint, crash, exception, fail | `debug-strategist`, `Explore` |
| **Architecture** | architecture, design, pattern, module, layer, structure, refactor | `backend-architect`, `Plan` |
| **API** | api, endpoint, rest, graphql, route, controller, handler, trpc | `api-developer`, `backend-architect` |
| **Frontend** | react, vue, angular, ui, component, state, hook, render, dom | `frontend-developer` |
| **Mobile** | mobile, ios, android, react-native, flutter, app, native | `mobile-developer` |
| **Desktop** | electron, tauri, desktop, cross-platform, native | `cross-platform-architect` |

### Language Domain (Auto-detected)

| Trigger | File Extensions | Content Patterns | Agents Selected |
|---------|-----------------|------------------|-----------------|
| **Python** | `.py` | `import`, `def`, `class`, `async def` | `python-pro` |
| **Django** | `.py` + `models.py`, `views.py` | `from django`, `models.Model` | `django-pro` |
| **FastAPI** | `.py` | `from fastapi`, `@app.get` | `fastapi-pro` |
| **TypeScript** | `.ts`, `.tsx` | `interface`, `type`, `: string` | `typescript-pro` |
| **JavaScript** | `.js`, `.jsx` | `const`, `let`, `function`, `=>` | `javascript-pro` |
| **Rust** | `.rs` | `fn`, `impl`, `struct`, `enum` | `rust-developer` |
| **Go** | `.go` | `package`, `func`, `go func` | `go-developer` |
| **C++** | `.cpp`, `.hpp`, `.h` | `#include`, `class`, `namespace` | `cpp-developer` |
| **Java** | `.java` | `public class`, `@Override` | `java-architect` |
| **Kotlin** | `.kt` | `fun`, `val`, `var`, `data class` | `kotlin-developer` |
| **Scala** | `.scala` | `object`, `trait`, `case class` | `scala-developer` |
| **Bash** | `.sh` | `#!/bin/bash`, `$`, `if [` | `bash-scripter` |
| **PowerShell** | `.ps1` | `$`, `Get-`, `Set-`, `Invoke-` | `powershell-developer` |
| **Haskell** | `.hs` | `module`, `data`, `::` | `haskell-developer` |
| **Elixir** | `.ex`, `.exs` | `defmodule`, `def`, `|>` | `elixir-developer` |
| **Embedded** | `.c` + `cortex`, `arm`, `stm32` | `#include`, `GPIO`, `HAL_` | `embedded-developer` |

### Infrastructure Domain

| Subdomain | Keywords | File Patterns | Agents Selected |
|-----------|----------|---------------|-----------------|
| **Kubernetes** | kubernetes, k8s, helm, pod, service, ingress, deployment | `.yaml` in `k8s/`, `helm/` | `kubernetes-architect` |
| **AWS** | aws, ec2, lambda, s3, cloudfront, cdk, cloudformation | `cdk.json`, `.tf`, `template.yaml` | `aws-architect` |
| **Azure** | azure, arm, blob, functions, cosmos | `azuredeploy.json`, `.bicep` | `azure-architect` |
| **GCP** | gcp, google cloud, compute, cloud run, bigquery | `cloudbuild.yaml` | `gcp-architect` |
| **CI/CD** | ci, cd, pipeline, github actions, jenkins, gitlab | `.github/workflows/`, `Jenkinsfile` | `cicd-engineer` |
| **Deployment** | deploy, release, rollback, blue-green, canary | `deploy/`, `release/` | `deployment-engineer` |
| **Validation** | validate, verify, pre-deploy, check | N/A | `validation-specialist` |

### Security Domain

| Subdomain | Keywords | Code Patterns | Agents Selected |
|-----------|----------|---------------|-----------------|
| **Vulnerabilities** | vulnerability, cve, exploit, injection, xss, sqli | `eval(`, `exec(`, `dangerouslySetInnerHTML` | `sast-analyst` |
| **Compliance** | compliance, owasp, soc2, gdpr, pci, hipaa, lgpd | N/A | `compliance-auditor` |
| **API Security** | auth, jwt, oauth, token, session, csrf, cors | `Authorization`, `Bearer`, `token` | `api-security-expert` |
| **Client Security** | xss, client, browser, storage, cookie | `localStorage`, `document.cookie` | `frontend-security-expert` |

### AI/ML Domain

| Subdomain | Keywords | Code Patterns | Agents Selected |
|-----------|----------|---------------|-----------------|
| **LLM** | llm, gpt, claude, openai, anthropic, prompt, embedding | `openai.`, `anthropic.`, `langchain` | `llm-developer` |
| **Agents** | agent, orchestration, chain, workflow, multi-agent | `Agent`, `Chain`, `Tool` | `agent-coordinator` |
| **Context** | context, token, window, chunk, summarize, rag | `chunk`, `embed`, `retrieve` | `context-optimizer` |
| **MLOps** | mlflow, kubeflow, training, inference, model | `model.fit`, `model.predict`, `pipeline` | `mlops-engineer` |

---

## Routing Algorithm

```python
class DomainRouter:
    def route(self, request: str, codebase: CodebaseInfo) -> AgentSelection:
        # Step 1: Extract signals
        keywords = self.extract_keywords(request)
        files = self.get_relevant_files(request, codebase)
        languages = self.detect_languages(files)

        # Step 2: Score domains
        domain_scores = {}
        for domain in ALL_DOMAINS:
            score = self.calculate_score(domain, keywords, files, languages)
            if score > THRESHOLD:
                domain_scores[domain] = score

        # Step 3: Select agents
        agents = []

        # Primary domain agents
        primary = max(domain_scores, key=domain_scores.get)
        agents.extend(DOMAIN_AGENTS[primary])

        # Secondary domain agents
        for domain, score in sorted(domain_scores.items(), key=lambda x: -x[1]):
            if domain != primary and score > SECONDARY_THRESHOLD:
                agents.extend(DOMAIN_AGENTS[domain][:1])  # Add top agent only

        # Language specialists
        for lang in languages:
            if lang in LANGUAGE_SPECIALISTS:
                agents.append(LANGUAGE_SPECIALISTS[lang])

        # Mandatory security check
        if self.touches_sensitive_code(files):
            if 'sast-analyst' not in agents:
                agents.insert(0, 'sast-analyst')

        # Step 4: Dedupe and limit
        agents = list(dict.fromkeys(agents))  # Remove duplicates, keep order
        agents = agents[:8]  # Max 8 agents

        # Step 5: Select orchestration pattern
        pattern = self.select_pattern(len(agents), domain_scores, request)

        return AgentSelection(agents=agents, pattern=pattern)
```

---

## Keyword Weights

Keywords have different weights based on specificity:

```
┌─────────────────────────────────────────────────────────────────┐
│  KEYWORD WEIGHT SYSTEM                                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  HIGH (1.0) - Explicit domain indicator                         │
│  ├── "security audit", "kubernetes", "typescript"               │
│  ├── Framework names: "react", "django", "fastapi"              │
│  └── Explicit: "check types", "find vulnerabilities"            │
│                                                                 │
│  MEDIUM (0.6) - Implied domain                                  │
│  ├── "review", "check", "analyze"                               │
│  ├── General terms: "backend", "frontend", "api"                │
│  └── Actions: "fix", "improve", "optimize"                      │
│                                                                 │
│  LOW (0.3) - Weak signal                                        │
│  ├── Generic: "code", "file", "function"                        │
│  └── Ambiguous: "look at", "see", "help with"                   │
│                                                                 │
│  BOOST (1.5x) - Modifier keywords                               │
│  ├── "comprehensive", "full", "complete" → More agents          │
│  ├── "quick", "fast", "brief" → Fewer agents                    │
│  └── "security", "secure" → Always add security agent           │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## File Pattern Analysis

### Directory-Based Detection

| Directory Pattern | Inferred Domain | Agents |
|-------------------|-----------------|--------|
| `server/`, `backend/`, `api/` | Backend | `backend-architect`, `api-developer` |
| `client/`, `frontend/`, `web/`, `src/` | Frontend | `frontend-developer` |
| `mobile/`, `ios/`, `android/` | Mobile | `mobile-developer` |
| `infra/`, `terraform/`, `k8s/` | Infrastructure | `kubernetes-architect`, `cicd-engineer` |
| `auth/`, `security/` | Security | `sast-analyst`, `api-security-expert` |
| `ml/`, `ai/`, `models/` | AI/ML | `llm-developer`, `mlops-engineer` |
| `drizzle/`, `prisma/`, `migrations/` | Database | Database specialist |
| `test/`, `tests/`, `__tests__/` | Testing | Test-related agents |

### File Extension Priority

```
PRIORITY 1 (Config files - high signal):
├── package.json → JavaScript/TypeScript ecosystem
├── Cargo.toml → Rust
├── go.mod → Go
├── pom.xml → Java/Maven
├── build.gradle → JVM languages
├── requirements.txt / pyproject.toml → Python
└── Dockerfile, docker-compose.yml → Infrastructure

PRIORITY 2 (Source files):
├── Analyze extension distribution
├── Most common = primary language
└── Secondary languages if > 20% of codebase

PRIORITY 3 (Content analysis):
├── Import statements
├── Framework-specific patterns
└── API patterns
```

---

## Context Inference

### Git Context Analysis

```markdown
## Git Signals

**Recent commits:** Analyze commit messages for domain hints
- "fix auth" → Security/Auth domain
- "add endpoint" → API domain
- "update styles" → Frontend domain

**Staged changes:** Focus on modified files
- Use diff to identify which domains are affected

**Branch name:** Parse for context
- "feature/auth-oauth" → Auth/Security
- "fix/mobile-crash" → Mobile
- "chore/k8s-update" → Infrastructure
```

### Project Structure Inference

```markdown
## Structure Analysis

**Monorepo detection:**
- packages/, apps/ → Multiple domains likely
- Select agents for each package in scope

**Framework detection:**
- next.config.js → Next.js (frontend + backend)
- vite.config.ts → Vite (frontend)
- nest-cli.json → NestJS (backend)

**Testing setup:**
- vitest.config.ts → Add test context
- jest.config.js → Add test context
- cypress/ → E2E testing context
```

---

## Routing Examples

### Example 1: Simple TypeScript Review

```
Request: "Review the TypeScript types in client/src/utils"

Analysis:
├── Keywords: "typescript", "types", "review"
├── Path: client/src/ → Frontend
├── Extension: .ts → TypeScript

Routing Decision:
├── Primary: typescript-pro (explicit TypeScript mention)
├── Pattern: SINGLE (narrow scope, single domain)

Result:
└── Agent: typescript-pro
    Scope: client/src/utils/**/*.ts
```

### Example 2: Security Audit

```
Request: "Comprehensive security audit of the authentication system"

Analysis:
├── Keywords: "comprehensive" (boost), "security" (HIGH), "audit" (HIGH), "authentication" (HIGH)
├── Implied scope: auth-related files
├── Boost: "comprehensive" → more agents

Routing Decision:
├── Primary: Security domain
├── Secondary: Backend (auth is usually backend)
├── Pattern: PARALLEL (multiple security agents)

Result:
├── Agents: sast-analyst, api-security-expert, compliance-auditor, backend-architect
├── Scope: server/auth/**, server/middleware/**, **/login*, **/session*
└── Pattern: PARALLEL
```

### Example 3: Full Stack Feature Review

```
Request: "Review the new user dashboard feature"

Analysis:
├── Keywords: "review", "user", "dashboard", "feature"
├── Implied: Full stack (dashboard = frontend + backend data)
├── Need to explore first (unknown scope)

Routing Decision:
├── Primary: Frontend (dashboard)
├── Secondary: Backend (data), Security (user data)
├── Pattern: ADAPTIVE (explore first)

Result:
├── Phase 1: Explore agent
├── Phase 2 (dynamic): frontend-developer, backend-architect, sast-analyst, [language-specialist]
└── Pattern: ADAPTIVE
```

### Example 4: Infrastructure Change

```
Request: "Review the Kubernetes deployment configuration changes"

Analysis:
├── Keywords: "kubernetes" (HIGH), "deployment", "configuration"
├── File patterns: k8s/, helm/, *.yaml
├── Domain: Infrastructure

Routing Decision:
├── Primary: kubernetes-architect
├── Secondary: cicd-engineer (deployment), validation-specialist
├── Security: Yes (infrastructure = sensitive)
├── Pattern: PARALLEL

Result:
├── Agents: kubernetes-architect, cicd-engineer, validation-specialist, sast-analyst
├── Scope: k8s/**, helm/**, .github/workflows/**
└── Pattern: PARALLEL
```

### Example 5: Multi-Language Project

```
Request: "Analyze code quality across the entire project"

Analysis:
├── Keywords: "analyze", "code quality", "entire project"
├── Scope: Entire codebase
├── Need language detection

Routing Decision:
├── Pattern: ADAPTIVE (explore first)
├── Will select language specialists dynamically

Result:
├── Phase 1: Explore (detect languages)
├── Phase 2: [Based on detection]
    ├── If TypeScript heavy: typescript-pro, javascript-pro
    ├── If Python heavy: python-pro
    ├── If multi-language: Top 3 language specialists
    ├── Always: sast-analyst (code quality includes security)
└── Pattern: ADAPTIVE → PARALLEL
```

---

## Mandatory Agent Rules

### Security Agent Required When:

```
ALWAYS include sast-analyst or api-security-expert when:

1. Files touched include:
   - */auth/*
   - */login*
   - */password*
   - */token*
   - */session*
   - *.env*
   - */secrets/*
   - */credentials/*

2. Keywords include:
   - auth, authentication, authorization
   - login, logout, session
   - password, credential, secret
   - token, jwt, oauth
   - permission, role, access

3. Code patterns include:
   - SQL queries
   - User input handling
   - File operations
   - External API calls
   - Cryptographic operations
```

### Explore Agent Required When:

```
ALWAYS include Explore when:

1. Scope is vague:
   - "review the project"
   - "analyze the codebase"
   - "check everything"

2. New codebase:
   - First time analyzing
   - No prior context

3. Broad keywords:
   - "comprehensive"
   - "full"
   - "entire"
   - "all"
```

---

## Conflict Resolution in Routing

### Too Many Agents Selected

```
IF selected_agents > 8:
    1. Keep all P0 agents (security if sensitive code)
    2. Keep primary domain agents
    3. Keep primary language specialist
    4. Drop secondary domain agents
    5. Drop secondary language specialists
    6. Keep Explore if scope unclear
```

### Overlapping Domains

```
IF frontend AND mobile:
    IF explicit mobile keywords:
        Primary: mobile-developer
        Secondary: frontend-developer (shared patterns)
    ELSE:
        Primary: frontend-developer
        Drop: mobile-developer (unless explicit)
```

### Conflicting Signals

```
IF keywords suggest X BUT files suggest Y:
    1. Weight file evidence higher (concrete vs. stated)
    2. Log the conflict
    3. Include agents for both if under limit
    4. Ask user to clarify if ambiguous
```

---

## Output Format

```typescript
interface RoutingDecision {
  agents: Agent[];              // Selected agents in priority order
  pattern: OrchestrationPattern; // SINGLE, PARALLEL, HIERARCHICAL, ADAPTIVE, MESH
  scope: {
    files: string[];           // Glob patterns for files to analyze
    directories: string[];     // Directories to focus on
    excludes: string[];        // Patterns to exclude
  };
  confidence: number;          // 0-1, how confident in this routing
  rationale: string;           // Why this routing was chosen
  alternatives: Agent[];       // Other agents that could be useful
}
```
