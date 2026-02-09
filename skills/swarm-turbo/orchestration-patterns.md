# Orchestration Patterns v3.0 - Advanced Swarm Coordination

> **Patterns for coordinating 36+ agents in optimal configurations**

---

## Orchestration Modes

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    ORCHESTRATION MODES                                  │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  SINGLE        One specialist, focused task                             │
│  ═══════       [Agent] → [Result]                                       │
│                                                                         │
│  PARALLEL      Multiple specialists, independent analysis               │
│  ════════      [A] [B] [C] → [Synthesis] → [Result]                     │
│                                                                         │
│  HIERARCHICAL  Multi-wave with context passing                          │
│  ═══════════   Wave1 → Wave2(+context) → Wave3(+context) → [Result]     │
│                                                                         │
│  ADAPTIVE      Dynamic agent selection based on findings                │
│  ════════      Explore → [Decide] → [Selected Agents] → [Result]        │
│                                                                         │
│  MESH          Interconnected specialists with cross-validation         │
│  ════          [A]↔[B]↔[C] → [Cross-validated Result]                   │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## Pattern 1: SINGLE Mode

**When to use:** Simple, focused tasks within one domain

```
┌───────────────────────────────────────────┐
│  SINGLE MODE                              │
├───────────────────────────────────────────┤
│                                           │
│  [User Request]                           │
│       ↓                                   │
│  [Domain Detection]                       │
│       ↓                                   │
│  [Single Specialist Agent]                │
│       ↓                                   │
│  [Direct Report]                          │
│                                           │
└───────────────────────────────────────────┘
```

**Example:**
```
Request: "Check TypeScript types in client/src/utils"

Execution:
└── Task: typescript-pro
    Prompt: "Analyze TypeScript type safety in client/src/utils"

Result: Direct output, no synthesis needed
```

**Trigger conditions:**
- Single domain detected
- Narrow scope (< 10 files)
- No security implications
- Specific language focus

---

## Pattern 2: PARALLEL Mode (Default Swarm)

**When to use:** Multi-domain analysis, comprehensive reviews

```
┌─────────────────────────────────────────────────────────────────┐
│  PARALLEL MODE                                                  │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  [User Request]                                                 │
│       ↓                                                         │
│  [Domain Detection → N domains]                                 │
│       ↓                                                         │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  SINGLE MESSAGE DISPATCH                                │   │
│  │                                                         │   │
│  │  ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐           │   │
│  │  │Agent 1 │ │Agent 2 │ │Agent 3 │ │Agent N │           │   │
│  │  │ ░░░░░░ │ │ ░░░░░░ │ │ ░░░░░░ │ │ ░░░░░░ │           │   │
│  │  └───┬────┘ └───┬────┘ └───┬────┘ └───┬────┘           │   │
│  │      │          │          │          │                 │   │
│  │      └──────────┴──────────┴──────────┘                 │   │
│  │                    ↓                                    │   │
│  │            [All Complete]                               │   │
│  └─────────────────────────────────────────────────────────┘   │
│       ↓                                                         │
│  [Synthesis Engine]                                             │
│       ↓                                                         │
│  [Unified Report]                                               │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

**Implementation:**
```
// ALL Task calls in ONE message for true parallelism
Message {
  Task[1]: { subagent_type: "Explore", prompt: "Map structure" }
  Task[2]: { subagent_type: "general-purpose", prompt: "Security analysis as sast-analyst..." }
  Task[3]: { subagent_type: "general-purpose", prompt: "Backend review as backend-architect..." }
  Task[4]: { subagent_type: "general-purpose", prompt: "Frontend review as frontend-developer..." }
}
```

**Max parallel agents:** 8

---

## Pattern 3: HIERARCHICAL Mode

**When to use:** Complex enterprise audits, phased analysis

```
┌─────────────────────────────────────────────────────────────────┐
│  HIERARCHICAL MODE                                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  WAVE 1: DISCOVERY                                              │
│  ┌──────────┐ ┌──────────┐                                      │
│  │ Explore  │ │   Plan   │                                      │
│  └────┬─────┘ └────┬─────┘                                      │
│       └──────┬─────┘                                            │
│              ↓                                                  │
│       [Discovery Context]                                       │
│              ↓                                                  │
│  WAVE 2: DEEP ANALYSIS (informed by Wave 1)                     │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐           │
│  │ Security │ │ Backend  │ │ Frontend │ │ Database │           │
│  └────┬─────┘ └────┬─────┘ └────┬─────┘ └────┬─────┘           │
│       └──────────┬─┴────────────┴──────────┘                    │
│                  ↓                                              │
│       [Analysis Context]                                        │
│                  ↓                                              │
│  WAVE 3: VALIDATION                                             │
│  ┌──────────┐ ┌──────────────────┐                              │
│  │   Bash   │ │ validation-spec. │                              │
│  └────┬─────┘ └────────┬─────────┘                              │
│       └────────┬───────┘                                        │
│                ↓                                                │
│  [Final Synthesis with Full Context]                            │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

**Context Passing Between Waves:**

```markdown
## Wave 2 Agent Prompt (includes Wave 1 context)

You are a Security Analyst performing deep security review.

### Context from Wave 1 (Discovery)

**Explore Agent Found:**
- 47 files in scope
- Entry points: server/index.ts, client/src/main.tsx
- Key auth files: server/auth/*.ts (8 files)
- Database: Drizzle ORM with PostgreSQL

**Plan Agent Identified:**
- Architecture: tRPC + React Query
- Auth pattern: JWT with refresh tokens
- Risk areas: token storage, session management

### Your Scope (Focused by Discovery)
Analyze these high-priority files identified by Wave 1:
- server/auth/login.ts
- server/auth/session.ts
- server/middleware/auth.ts

[Continue with normal agent prompt...]
```

---

## Pattern 4: ADAPTIVE Mode

**When to use:** Unknown codebase, exploratory analysis

```
┌─────────────────────────────────────────────────────────────────┐
│  ADAPTIVE MODE                                                  │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  PHASE 1: EXPLORE                                               │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  Explore Agent: Full codebase scan                       │   │
│  │  Output: Technology stack, file map, domain indicators   │   │
│  └─────────────────────────────────────────────────────────┘   │
│                          ↓                                      │
│  PHASE 2: DYNAMIC SELECTION                                     │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  Based on Explore findings:                              │   │
│  │  - Detected: TypeScript, React, tRPC, PostgreSQL         │   │
│  │  - Selected: typescript-pro, frontend-developer,         │   │
│  │              backend-architect, sast-analyst             │   │
│  └─────────────────────────────────────────────────────────┘   │
│                          ↓                                      │
│  PHASE 3: PARALLEL ANALYSIS                                     │
│  [Execute selected agents in parallel]                          │
│                          ↓                                      │
│  [Synthesis]                                                    │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

**Decision Logic:**
```
AFTER Explore completes:

languages = explore.detectedLanguages
frameworks = explore.detectedFrameworks
concerns = explore.identifiedRisks

selectedAgents = []

# Language specialists
FOR lang IN languages:
  IF hasSpecialist(lang):
    selectedAgents.add(getSpecialist(lang))

# Framework specialists
IF "react" IN frameworks:
  selectedAgents.add(frontend-developer)
IF "express" OR "fastapi" OR "trpc" IN frameworks:
  selectedAgents.add(backend-architect)
IF "kubernetes" IN frameworks:
  selectedAgents.add(kubernetes-architect)

# Risk-based selection
IF concerns.hasSecurity:
  selectedAgents.add(sast-analyst)
IF concerns.hasPerformance:
  selectedAgents.add(performance optimizer)

RETURN selectedAgents[:8]  # Max 8
```

---

## Pattern 5: MESH Mode

**When to use:** High-stakes analysis requiring cross-validation

```
┌─────────────────────────────────────────────────────────────────┐
│  MESH MODE (Cross-Validation)                                   │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ROUND 1: Independent Analysis                                  │
│  ┌─────────┐     ┌─────────┐     ┌─────────┐                   │
│  │ Agent A │     │ Agent B │     │ Agent C │                   │
│  │ Security│     │ Backend │     │ QA/Test │                   │
│  └────┬────┘     └────┬────┘     └────┬────┘                   │
│       │               │               │                         │
│       └───────────────┴───────────────┘                         │
│                       ↓                                         │
│              [Initial Findings]                                 │
│                       ↓                                         │
│  ROUND 2: Cross-Review (each agent reviews others' findings)    │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  Security reviews Backend's findings                     │   │
│  │  Backend reviews Security's findings                     │   │
│  │  QA validates both                                       │   │
│  └─────────────────────────────────────────────────────────┘   │
│                       ↓                                         │
│  [Cross-Validated Report with Confidence Scores]                │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

**Round 2 Prompt Template:**
```markdown
You are a Backend Architect performing cross-validation.

## Your Original Findings
[Paste Agent B's findings from Round 1]

## Security Agent's Findings to Review
[Paste Agent A's findings from Round 1]

## Your Tasks
1. Validate security findings from your backend expertise perspective
2. Identify any findings you AGREE with (mark as CONFIRMED)
3. Identify any findings you DISAGREE with (mark as DISPUTED + reason)
4. Add any findings they missed that you can see
5. Assign confidence score (HIGH/MEDIUM/LOW) to each finding

## Output Format
| Finding | Your Verdict | Confidence | Notes |
|---------|--------------|------------|-------|
```

---

## Specialized Patterns

### Pattern S1: Security-First Audit

```
PARALLEL:
├── sast-analyst: "Vulnerability scan"
├── api-security-expert: "API security review"
├── frontend-security-expert: "Client-side security"
├── compliance-auditor: "Compliance check"
└── Explore: "Find all auth/input/data code"

THEN SEQUENTIAL:
└── Bash: "Run security tools (npm audit, etc.)"

Output: Security Assessment Report
```

### Pattern S2: Full Stack Implementation Review

```
PARALLEL:
├── backend-architect: "Backend design review"
├── frontend-developer: "Frontend review"
├── typescript-pro: "Type safety"
├── sast-analyst: "Security scan"
├── cicd-engineer: "Pipeline review"
└── Explore: "Map all changed files"

Output: Implementation Quality Report
```

### Pattern S3: Performance Investigation

```
ADAPTIVE:
1. Explore: "Find performance-critical paths"

THEN PARALLEL (based on findings):
├── [language-specialist]: "Language-specific optimization"
├── backend-architect: "Backend performance"
├── frontend-developer: "Frontend performance"
└── Bash: "Run performance benchmarks"

Output: Performance Analysis Report
```

### Pattern S4: Database Migration Review

```
HIERARCHICAL:
WAVE 1:
├── Explore: "Find all migration files and schema"
└── Plan: "Analyze migration strategy"

WAVE 2:
├── [database-specialist]: "Schema review"
├── backend-architect: "Data access patterns"
└── sast-analyst: "Data security"

WAVE 3:
├── validation-specialist: "Pre-migration validation"
└── Bash: "Dry-run migration"

Output: Migration Readiness Report
```

### Pattern S5: Multi-Language Project

```
ADAPTIVE:
1. Explore: "Identify all languages in use"

PARALLEL (language specialists for each detected):
├── typescript-pro: "TypeScript code"
├── python-pro: "Python code"
├── rust-developer: "Rust code"
├── go-developer: "Go code"
└── sast-analyst: "Cross-language security"

Output: Multi-Language Quality Report
```

### Pattern S6: Infrastructure Audit

```
PARALLEL:
├── kubernetes-architect: "K8s configs"
├── aws-architect: "AWS resources"
├── cicd-engineer: "Pipelines"
├── deployment-engineer: "Deployment strategy"
├── validation-specialist: "Pre-deploy checks"
└── sast-analyst: "Infra security"

Output: Infrastructure Health Report
```

### Pattern S7: AI/ML System Review

```
PARALLEL:
├── llm-developer: "LLM integration"
├── agent-coordinator: "Multi-agent patterns"
├── context-optimizer: "Context efficiency"
├── mlops-engineer: "ML pipeline"
└── sast-analyst: "AI security (prompt injection)"

Output: AI System Health Report
```

---

## Pattern Selection Algorithm

```
FUNCTION selectPattern(request, codebaseInfo):

  # Check for explicit mode request
  IF request.contains("hierarchical") OR request.contains("enterprise"):
    RETURN HIERARCHICAL

  IF request.contains("cross-validate") OR request.contains("high-stakes"):
    RETURN MESH

  # Analyze request complexity
  domains = detectDomains(request)
  scope = estimateScope(request, codebaseInfo)

  # Single domain, narrow scope
  IF domains.count == 1 AND scope < 10 files:
    RETURN SINGLE

  # Unknown codebase
  IF codebaseInfo.isNew OR request.needsExploration:
    RETURN ADAPTIVE

  # Multi-domain, known codebase
  IF domains.count >= 2:
    IF scope > 100 files OR request.isEnterprise:
      RETURN HIERARCHICAL
    ELSE:
      RETURN PARALLEL

  # Default to parallel for flexibility
  RETURN PARALLEL
```

---

## Execution Timing

```
┌─────────────────────────────────────────────────────────────────┐
│  EXECUTION TIMING (Relative)                                    │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  SINGLE       ████                     Fast                     │
│  PARALLEL     █████████                Medium (parallel = fast) │
│  ADAPTIVE     ████████████             Medium (2 phases)        │
│  HIERARCHICAL █████████████████        Longer (3 waves)         │
│  MESH         ████████████████████████ Longest (2 rounds)       │
│                                                                 │
│  Trade-off: More thorough = more time                           │
│  Parallel within waves minimizes impact                         │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## Error Recovery

### Agent Failure Handling

```
IF agent fails:
  1. Log failure with error
  2. Mark as FAILED in status
  3. Continue with remaining agents
  4. Note incomplete coverage in synthesis
  5. Suggest re-run for failed scope

Example output:
"⚠️ Backend agent failed (timeout). Analysis of server/routers incomplete.
 Consider re-running: /swarm-turbo backend-only server/routers"
```

### Partial Results Synthesis

```
IF some agents failed:
  - Synthesize available results
  - Clearly mark incomplete areas
  - Provide confidence level: "Partial (3/5 agents)"
  - List what was NOT analyzed
```

### Timeout Handling

```
Default timeout: 2 minutes per agent
Extended timeout: 5 minutes for large scopes

IF timeout approaching:
  - Agent should return partial results
  - Mark findings as "partial scan"
  - Suggest scope reduction
```

---

## Best Practices

### DO

- ✅ Always use PARALLEL dispatch (single message)
- ✅ Include Explore in unknown codebases
- ✅ Use HIERARCHICAL for enterprise audits
- ✅ Include security agent when touching sensitive code
- ✅ Pass context between waves in hierarchical mode
- ✅ Handle agent failures gracefully
- ✅ Limit to 8 agents max per wave

### DON'T

- ❌ Send Task calls in separate messages (loses parallelism)
- ❌ Use MESH for simple reviews (overkill)
- ❌ Skip discovery phase for unknown codebases
- ❌ Exceed 8 agents (context overflow)
- ❌ Use hierarchical for simple tasks (unnecessary delay)
- ❌ Ignore agent failures in synthesis
