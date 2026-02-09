# Optimization Guide v3.0 - Performance & Token Management

> **Maximizing swarm efficiency while minimizing resource usage**

---

## Overview

Swarm Turbo can deploy up to 8 parallel agents, each consuming context tokens. This guide ensures optimal performance without exceeding practical limits.

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    TOKEN BUDGET MODEL                                   │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  TOTAL SWARM BUDGET: ~6000 tokens                                       │
│                                                                         │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │  INPUT (per agent): 150-200 tokens                              │   │
│  │  ├── Role definition: 50 tokens                                 │   │
│  │  ├── Scope specification: 50 tokens                             │   │
│  │  ├── Output format: 30 tokens                                   │   │
│  │  └── Context/constraints: 20-70 tokens                          │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │  OUTPUT (per agent): 300-500 tokens                             │   │
│  │  ├── Findings table: 200-300 tokens                             │   │
│  │  ├── Summary: 50-100 tokens                                     │   │
│  │  └── Recommendations: 50-100 tokens                             │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │  SYNTHESIS: 500-1000 tokens                                     │   │
│  │  ├── Merging: 200 tokens                                        │   │
│  │  ├── Conflict resolution: 100 tokens                            │   │
│  │  ├── Final report: 500-700 tokens                               │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│  8-AGENT SWARM: 8×(200+400) + 1000 = ~5800 tokens                       │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## Token Optimization Strategies

### Strategy 1: Concise Prompts

```
┌─────────────────────────────────────────────────────────────────┐
│  PROMPT OPTIMIZATION                                            │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  VERBOSE (270 tokens):                                          │
│  "You are a security analyst. Your job is to carefully         │
│   examine the code files for any potential security issues      │
│   that could be exploited by malicious actors. Please look      │
│   at authentication, authorization, input validation, and       │
│   any other security concerns. When you find issues, please     │
│   explain them in detail with the file name, line number,       │
│   what the problem is, and how to fix it."                      │
│                                                                 │
│  OPTIMIZED (95 tokens):                                         │
│  "Security audit of [scope].                                    │
│   Check: auth, validation, injection, data exposure.            │
│   Output: | Severity | Location | Issue | Fix |                 │
│   Max 400 tokens."                                              │
│                                                                 │
│  SAVINGS: 175 tokens per agent = 1400 tokens for 8 agents       │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### Strategy 2: Output Constraints

Always include token limits in agent prompts:

```markdown
## Agent Prompt Template

You are a [ROLE] analyzing [SCOPE].

**Focus:** [key areas]

**Output Format:**
| Priority | Location | Issue | Fix |
|----------|----------|-------|-----|

**Constraints:**
- Maximum 400 tokens output
- Use tables, not prose
- Reference file:line only
- Top 10 findings only
```

### Strategy 3: Smart Scope Definition

```
┌─────────────────────────────────────────────────────────────────┐
│  SCOPE OPTIMIZATION                                             │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  TOO BROAD (inefficient):                                       │
│  "Analyze the entire server directory"                          │
│  → Agent wastes tokens on irrelevant files                      │
│                                                                 │
│  OPTIMIZED (focused):                                           │
│  "Analyze server/auth/*.ts and server/middleware/auth.ts"       │
│  → Agent focuses on relevant files only                         │
│                                                                 │
│  USE GLOB PATTERNS:                                             │
│  ├── "server/auth/**" (auth module)                             │
│  ├── "**/*.test.ts" (test files)                                │
│  └── "client/src/pages/Login*.tsx" (specific pages)             │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### Strategy 4: Prioritized Output

```
INSTRUCT AGENTS TO PRIORITIZE:

"Report findings in this order:
1. Critical (P0): Always include, full details
2. High (P1): Always include, summary format
3. Medium (P2): Top 3 only, brief
4. Low (P3): Count only ('5 low-priority items')

If over 400 tokens, drop P3 and reduce P2."
```

---

## Performance Optimization

### Parallel Execution

```
┌─────────────────────────────────────────────────────────────────┐
│  PARALLELIZATION BENEFIT                                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  SEQUENTIAL (8 agents):                                         │
│  Agent1 ████░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░      │
│  Agent2      ████░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░      │
│  Agent3           ████░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░      │
│  ...                                                            │
│  Total: 8 × agent_time                                          │
│                                                                 │
│  PARALLEL (8 agents in single message):                         │
│  Agent1 ████                                                    │
│  Agent2 ████                                                    │
│  Agent3 ████                                                    │
│  Agent4 ████                                                    │
│  Agent5 ████                                                    │
│  Agent6 ████                                                    │
│  Agent7 ████                                                    │
│  Agent8 ████                                                    │
│  Total: max(agent_times) ≈ 1 × agent_time                       │
│                                                                 │
│  SPEEDUP: ~8x faster                                            │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

**CRITICAL:** All Task calls MUST be in a SINGLE message for parallelism.

```
// CORRECT - Parallel execution
Message {
  Task[1]: agent1_config
  Task[2]: agent2_config
  Task[3]: agent3_config
}
// All 3 run simultaneously

// WRONG - Sequential execution (loses benefit)
Message { Task[1]: agent1_config }
[wait]
Message { Task[2]: agent2_config }
[wait]
Message { Task[3]: agent3_config }
// 3x slower
```

### Agent Count Optimization

```
┌─────────────────────────────────────────────────────────────────┐
│  OPTIMAL AGENT COUNT                                            │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  TASK COMPLEXITY          RECOMMENDED AGENTS                    │
│  ─────────────────────────────────────────                      │
│  Simple review            1-2 agents                            │
│  Feature analysis         3-4 agents                            │
│  Comprehensive audit      5-6 agents                            │
│  Enterprise full audit    7-8 agents                            │
│                                                                 │
│  MORE AGENTS ≠ BETTER RESULTS                                   │
│  ├── Diminishing returns after 5 agents                         │
│  ├── More overlap/redundancy                                    │
│  ├── Harder synthesis                                           │
│  └── Token budget strain                                        │
│                                                                 │
│  RECOMMENDATION: Start with 4-5, scale up if needed             │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### Scope Right-Sizing

| Scope Size | Files | Agent Recommendation |
|------------|-------|----------------------|
| Tiny | 1-5 | 1-2 agents (SINGLE mode) |
| Small | 5-20 | 2-3 agents |
| Medium | 20-50 | 3-5 agents |
| Large | 50-100 | 4-6 agents |
| Very Large | 100+ | Use HIERARCHICAL with waves |

---

## Model Selection

### Agent Model Optimization

```
┌─────────────────────────────────────────────────────────────────┐
│  MODEL SELECTION BY TASK                                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  USE HAIKU (fast, cheap):                                       │
│  ├── Explore agent (file mapping)                               │
│  ├── Simple pattern searches                                    │
│  ├── Syntax checking                                            │
│  └── File listing/organization                                  │
│                                                                 │
│  USE SONNET (balanced):                                         │
│  ├── Code review                                                │
│  ├── Security analysis                                          │
│  ├── Architecture review                                        │
│  └── Most specialist tasks                                      │
│                                                                 │
│  USE OPUS (when needed):                                        │
│  ├── Complex architectural decisions                            │
│  ├── Nuanced security analysis                                  │
│  ├── Cross-domain synthesis                                     │
│  └── Enterprise audits                                          │
│                                                                 │
│  COST/SPEED TRADE-OFF:                                          │
│  Haiku: 1x cost, 1x speed                                       │
│  Sonnet: 5x cost, 0.8x speed                                    │
│  Opus: 25x cost, 0.6x speed                                     │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### Mixed Model Strategy

```
For a 5-agent swarm:

Task[1]: Explore (model: "haiku")      // Fast file mapping
Task[2]: sast-analyst (model: "sonnet") // Security needs quality
Task[3]: backend-architect (model: "sonnet")
Task[4]: typescript-pro (model: "sonnet")
Task[5]: validation (model: "haiku")   // Simple verification

Cost savings: ~30% vs all-sonnet
Speed improvement: ~20%
Quality: Maintained for critical tasks
```

---

## Output Compression

### Table Format (Preferred)

```
INSTEAD OF (verbose, ~200 tokens):
"I found a security issue in the login.ts file on line 45.
The problem is that user input is being directly passed to the
database query without any sanitization. This could allow an
attacker to perform SQL injection attacks. To fix this, you
should use parameterized queries or an ORM that handles
escaping automatically."

USE (compressed, ~40 tokens):
| P0 | login.ts:45 | SQL injection - unsanitized input | Use parameterized queries |
```

### Summary Compression

```
INSTEAD OF (verbose, ~150 tokens):
"After thoroughly analyzing the codebase, I identified several
issues that need attention. The most critical one involves the
authentication system, where there's a potential for SQL injection.
Additionally, there are some medium-priority issues related to
input validation and a few low-priority code style concerns."

USE (compressed, ~30 tokens):
Summary: 1 critical (SQL injection), 3 medium (validation), 5 low (style)
```

### Location References

```
INSTEAD OF:
"/Users/john/projects/myapp/src/server/auth/login.ts, starting at line 45"

USE:
server/auth/login.ts:45

INSTEAD OF:
"The function handleLogin in the file server/auth/login.ts"

USE:
login.ts:45 (handleLogin)
```

---

## Caching Strategies

### Context Reuse

```
FOR hierarchical swarms:

WAVE 1 produces context:
├── File map
├── Technology stack
├── Key entry points

WAVE 2 receives compressed context:
"Context: 47 files, TypeScript/React/tRPC, entry: server/index.ts,
 auth: server/auth/*, risk: JWT storage"

NOT full Wave 1 output (saves ~500 tokens)
```

### Finding Deduplication Early

```
DURING collection (before synthesis):

IF agent outputs overlap significantly:
    Deduplicate immediately
    Don't carry duplicates to synthesis

SAVES synthesis tokens when agents find same issues
```

---

## Error Handling

### Timeout Management

```
AGENT TIMEOUT SETTINGS:

Default: 2 minutes
├── Sufficient for most analyses
├── Prevents runaway agents
└── Allows parallel completion

Extended: 5 minutes
├── Large codebases
├── Complex analysis
└── Set explicitly when needed

IF timeout approaching:
├── Agent should return partial results
├── Mark as "partial scan"
├── Continue with other agents
```

### Graceful Degradation

```
IF agent fails:
    1. Log failure (don't crash swarm)
    2. Continue with remaining agents
    3. Note incomplete coverage
    4. Synthesis handles partial data

IF multiple agents fail:
    1. Present available findings
    2. Clearly mark gaps
    3. Suggest targeted re-run

IF all agents fail:
    1. Return error to user
    2. Suggest debugging steps
    3. Offer manual fallback
```

---

## Resource Budgeting

### Per-Swarm Budget

```typescript
interface SwarmBudget {
  maxAgents: 8;
  maxTokensPerAgent: {
    input: 200;
    output: 500;
  };
  maxSynthesisTokens: 1000;
  maxTotalTokens: 6000;
  timeoutPerAgent: 120000; // 2 minutes
  maxTotalTime: 300000;    // 5 minutes
}
```

### Budget Allocation

```
FOR an 8-agent swarm with 6000 token budget:

ALLOCATION:
├── Agent inputs: 8 × 150 = 1200 tokens
├── Agent outputs: 8 × 400 = 3200 tokens
├── Synthesis: 1000 tokens
├── Buffer: 600 tokens
└── TOTAL: 6000 tokens

IF over budget:
├── Reduce agent count
├── Narrow scope
├── Use more aggressive compression
└── Split into multiple swarms
```

---

## Monitoring & Metrics

### Track These Metrics

```
PER SWARM:
├── Total agents deployed
├── Successful agents
├── Failed agents
├── Total tokens used
├── Execution time
├── Findings count
├── Deduplicated count
└── Synthesis quality score

PER AGENT:
├── Tokens in/out
├── Execution time
├── Finding count
├── Confidence scores
└── Coverage (files analyzed)
```

### Performance Benchmarks

```
GOOD SWARM PERFORMANCE:
├── Completion: < 3 minutes
├── Token efficiency: > 1 finding per 50 tokens
├── Deduplication: < 30% duplicate findings
├── Coverage: > 80% of scope files analyzed
└── Confidence: > 70% average confidence

NEEDS OPTIMIZATION:
├── Completion: > 5 minutes
├── Token efficiency: < 1 finding per 100 tokens
├── Deduplication: > 50% duplicates
├── Coverage: < 50% of scope
└── Confidence: < 50% average
```

---

## Quick Reference

### Optimal Swarm Configuration

| Use Case | Agents | Model | Budget |
|----------|--------|-------|--------|
| Quick review | 2-3 | haiku/sonnet | 2000 |
| Standard audit | 4-5 | sonnet | 4000 |
| Full security | 5-6 | sonnet | 5000 |
| Enterprise | 7-8 | sonnet/opus | 6000 |

### Token Budget Cheat Sheet

| Component | Min | Max | Target |
|-----------|-----|-----|--------|
| Agent prompt | 100 | 200 | 150 |
| Agent output | 300 | 500 | 400 |
| Synthesis | 500 | 1000 | 700 |
| Per-agent total | 400 | 700 | 550 |
| 8-agent swarm | 4000 | 6000 | 5000 |

### Anti-Patterns to Avoid

| Anti-Pattern | Problem | Solution |
|--------------|---------|----------|
| Sequential Task calls | Loses parallelism | Single message dispatch |
| Verbose prompts | Wastes input tokens | Use templates |
| No output limit | Agent outputs too long | Add "max 400 tokens" |
| Too many agents | Diminishing returns | Right-size for task |
| Overlapping scopes | Duplicate findings | Clear scope partition |
| Full file paths | Wastes tokens | Use file:line format |
| Prose over tables | Inefficient | Use structured output |
