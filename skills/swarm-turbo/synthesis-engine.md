# Synthesis Engine v3.0 - Advanced Multi-Agent Merging

> **Intelligent consolidation of findings from multiple specialized agents**

---

## Overview

The Synthesis Engine transforms raw agent outputs into unified, actionable reports. It handles deduplication, conflict resolution, cross-correlation, and prioritization across 36+ agent types.

```
┌─────────────────────────────────────────────────────────────────────────┐
│                      SYNTHESIS ENGINE PIPELINE                          │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  STAGE 1: COLLECT                                                       │
│  └── Gather all agent outputs                                           │
│                                                                         │
│  STAGE 2: NORMALIZE                                                     │
│  └── Convert to unified finding format                                  │
│                                                                         │
│  STAGE 3: DEDUPLICATE                                                   │
│  └── Remove redundant findings                                          │
│                                                                         │
│  STAGE 4: CORRELATE                                                     │
│  └── Link related findings across domains                               │
│                                                                         │
│  STAGE 5: CONFLICT                                                      │
│  └── Detect and resolve conflicts                                       │
│                                                                         │
│  STAGE 6: PRIORITIZE                                                    │
│  └── Rank by severity and impact                                        │
│                                                                         │
│  STAGE 7: PRESENT                                                       │
│  └── Generate final report                                              │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## Stage 1: COLLECT

### Input Gathering

```typescript
interface AgentOutput {
  agentId: string;              // Task ID
  agentRole: string;            // e.g., "sast-analyst"
  status: 'success' | 'partial' | 'failed';
  findings: Finding[];
  metadata: {
    filesAnalyzed: number;
    tokensUsed: number;
    executionTime: number;
  };
  rawOutput: string;            // Full agent response
}

interface Finding {
  severity: 'critical' | 'high' | 'medium' | 'low' | 'info';
  category: string;             // e.g., "security", "performance"
  location: string;             // file:line format
  issue: string;
  recommendation: string;
  cwe?: string;                 // For security findings
  confidence: number;           // 0-1
}
```

### Collection Protocol

```
FOR each completed Task:
    1. Parse output for structured findings
    2. Extract metadata (files analyzed, etc.)
    3. Handle partial results (agent timeout)
    4. Log failed agents for reporting

IF agent output is unstructured:
    1. Attempt to extract findings from prose
    2. Infer severity from language ("critical", "must fix")
    3. Mark confidence as MEDIUM (may have parsing errors)
```

---

## Stage 2: NORMALIZE

### Unified Finding Format

All findings are converted to:

```typescript
interface UnifiedFinding {
  id: string;                   // Unique identifier
  sources: string[];            // Which agents reported this
  severity: Severity;           // Normalized severity
  category: Category;           // Normalized category
  location: Location;           // Parsed location
  issue: string;                // Normalized description
  recommendation: string;       // Merged recommendation
  confidence: number;           // Average confidence
  tags: string[];               // Searchable tags
  relatedFindings: string[];    // IDs of correlated findings
}

interface Location {
  file: string;
  line: number;
  endLine?: number;
  function?: string;
  component?: string;
}

type Severity = 'P0' | 'P1' | 'P2' | 'P3';  // Critical, High, Medium, Low/Info
type Category = 'security' | 'performance' | 'reliability' | 'maintainability' | 'compliance';
```

### Normalization Rules

```
SEVERITY MAPPING:
├── critical → P0
├── high → P1
├── medium → P2
├── low, info → P3

CATEGORY MAPPING:
├── vulnerability, injection, auth, xss, sqli → security
├── slow, memory, cpu, render, optimize → performance
├── bug, error, crash, null → reliability
├── style, pattern, readability, complexity → maintainability
├── owasp, gdpr, soc2, compliance → compliance

LOCATION PARSING:
├── "file.ts:42" → { file: "file.ts", line: 42 }
├── "file.ts:42-50" → { file: "file.ts", line: 42, endLine: 50 }
├── "file.ts (function foo)" → { file: "file.ts", function: "foo" }
```

---

## Stage 3: DEDUPLICATE

### Deduplication Strategy

```
┌─────────────────────────────────────────────────────────────────┐
│  DEDUPLICATION RULES                                            │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  EXACT DUPLICATE:                                               │
│  Same file + same line + same issue type                        │
│  → MERGE: Keep highest severity, combine recommendations        │
│                                                                 │
│  NEAR DUPLICATE:                                                │
│  Same file + lines within ±5 + similar issue                    │
│  → MERGE: Create range, keep highest severity                   │
│                                                                 │
│  SEMANTIC DUPLICATE:                                            │
│  Different files + same root cause                              │
│  → GROUP: Link as related, note pattern                         │
│                                                                 │
│  OVERLAP:                                                       │
│  One finding is subset of another                               │
│  → KEEP: More comprehensive finding only                        │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### Deduplication Algorithm

```python
def deduplicate(findings: List[UnifiedFinding]) -> List[UnifiedFinding]:
    # Group by file
    by_file = group_by(findings, lambda f: f.location.file)

    deduplicated = []

    for file, file_findings in by_file.items():
        # Sort by line number
        sorted_findings = sorted(file_findings, key=lambda f: f.location.line)

        i = 0
        while i < len(sorted_findings):
            current = sorted_findings[i]
            cluster = [current]

            # Find nearby findings (within ±5 lines)
            j = i + 1
            while j < len(sorted_findings):
                next_finding = sorted_findings[j]
                if abs(next_finding.location.line - current.location.line) <= 5:
                    if is_similar_issue(current, next_finding):
                        cluster.append(next_finding)
                        j += 1
                    else:
                        break
                else:
                    break

            # Merge cluster
            if len(cluster) > 1:
                merged = merge_findings(cluster)
                deduplicated.append(merged)
            else:
                deduplicated.append(current)

            i = j if j > i else i + 1

    return deduplicated

def merge_findings(cluster: List[UnifiedFinding]) -> UnifiedFinding:
    return UnifiedFinding(
        id=generate_id(),
        sources=flatten([f.sources for f in cluster]),
        severity=max(cluster, key=lambda f: SEVERITY_RANK[f.severity]).severity,
        category=most_common([f.category for f in cluster]),
        location=create_range_location(cluster),
        issue=merge_descriptions(cluster),
        recommendation=merge_recommendations(cluster),
        confidence=average([f.confidence for f in cluster]),
        tags=unique(flatten([f.tags for f in cluster])),
        relatedFindings=[]
    )
```

---

## Stage 4: CORRELATE

### Cross-Domain Correlation

Find findings that are related across different domains:

```
┌─────────────────────────────────────────────────────────────────┐
│  CORRELATION PATTERNS                                           │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  SAME ROOT CAUSE                                                │
│  Security: "Missing input validation in auth.ts:45"             │
│  Backend: "User input passed directly to DB in auth.ts:52"      │
│  → Correlation: Both stem from lack of validation               │
│                                                                 │
│  ATTACK CHAIN                                                   │
│  Frontend: "XSS possible in comment component"                  │
│  Backend: "User content rendered without sanitization"          │
│  → Correlation: Combined attack vector                          │
│                                                                 │
│  DEPENDENCY                                                     │
│  Performance: "Slow query in getUsers"                          │
│  Database: "Missing index on users.email"                       │
│  → Correlation: Index would fix performance                     │
│                                                                 │
│  CONFLICT                                                       │
│  Security: "Use httpOnly cookies"                               │
│  Frontend: "Access token from localStorage"                     │
│  → Correlation: Architectural conflict                          │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### Correlation Algorithm

```python
def correlate(findings: List[UnifiedFinding]) -> List[UnifiedFinding]:
    # Build correlation index
    correlations = []

    for i, finding_a in enumerate(findings):
        for j, finding_b in enumerate(findings[i+1:], start=i+1):
            # Check for correlation
            if is_correlated(finding_a, finding_b):
                correlations.append(Correlation(
                    finding_a_id=finding_a.id,
                    finding_b_id=finding_b.id,
                    type=determine_correlation_type(finding_a, finding_b),
                    strength=calculate_correlation_strength(finding_a, finding_b)
                ))

    # Apply correlations to findings
    for correlation in correlations:
        findings[correlation.finding_a_id].relatedFindings.append(correlation.finding_b_id)
        findings[correlation.finding_b_id].relatedFindings.append(correlation.finding_a_id)

    return findings

def is_correlated(a: UnifiedFinding, b: UnifiedFinding) -> bool:
    # Same file, different aspects
    if a.location.file == b.location.file:
        if abs(a.location.line - b.location.line) <= 20:
            return True

    # Same function/component
    if a.location.function and a.location.function == b.location.function:
        return True

    # Semantic similarity in issue description
    if semantic_similarity(a.issue, b.issue) > 0.7:
        return True

    # Known correlation patterns
    if matches_known_pattern(a, b):
        return True

    return False
```

### Known Correlation Patterns

| Pattern | Finding A | Finding B | Correlation Type |
|---------|-----------|-----------|------------------|
| Input Validation | Security: no validation | Backend: unsanitized input | ROOT_CAUSE |
| Auth Chain | Missing rate limit | Weak password policy | ATTACK_CHAIN |
| Perf + Index | Slow query | Missing index | DEPENDENCY |
| Security Conflict | httpOnly recommendation | localStorage usage | CONFLICT |
| Type Safety | `any` usage | Runtime error | ROOT_CAUSE |
| Error Handling | Missing try/catch | Unhandled promise | DEPENDENCY |

---

## Stage 5: CONFLICT

### Conflict Detection

```
CONFLICT TYPES:

1. APPROACH CONFLICT
   Agent A recommends X, Agent B recommends Y for same issue
   Example: "Use JWT" vs "Use sessions"

2. SEVERITY CONFLICT
   Agents disagree on severity
   Example: Security says "Critical", Backend says "Medium"

3. PRIORITY CONFLICT
   Agents disagree on fix order
   Example: "Fix X first" vs "Fix Y first"

4. ARCHITECTURAL CONFLICT
   Recommendations are mutually exclusive
   Example: "Add caching" vs "Remove stale data immediately"
```

### Conflict Resolution Rules

```
┌─────────────────────────────────────────────────────────────────┐
│  CONFLICT RESOLUTION HIERARCHY                                  │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  RULE 1: SECURITY ALWAYS WINS                                   │
│  If conflict involves security, security recommendation wins    │
│                                                                 │
│  RULE 2: MORE RESTRICTIVE WINS                                  │
│  For thresholds/limits, use more restrictive value              │
│  Example: Rate limit 100/min vs 50/min → 50/min                 │
│                                                                 │
│  RULE 3: HIGHER SEVERITY WINS                                   │
│  For severity conflicts, use maximum severity                   │
│  Example: Medium vs Critical → Critical                         │
│                                                                 │
│  RULE 4: MAJORITY WINS                                          │
│  If 3+ agents agree vs 1 disagree, majority wins                │
│                                                                 │
│  RULE 5: ESCALATE TO USER                                       │
│  For architectural conflicts, ask user                          │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### Conflict Resolution Output

```markdown
## Conflicts Resolved

### Auto-Resolved (3)

| Conflict | Resolution | Method | Agents |
|----------|------------|--------|--------|
| Rate limit threshold | 50/min | More restrictive | api-security ✓ |
| Session storage | httpOnly cookie | Security priority | sast ✓ |
| Severity: missing index | P1 (High) | Max severity | backend, database |

### User Decision Required (1)

| Conflict | Option A | Option B | Recommendation |
|----------|----------|----------|----------------|
| State management | Redux | Context API | Context (simpler) |

```

---

## Stage 6: PRIORITIZE

### Priority Scoring

```
PRIORITY SCORE = (Severity × 4) + (Confidence × 2) + (Impact × 2) + (Urgency × 2)

Where:
- Severity: P0=4, P1=3, P2=2, P3=1
- Confidence: 0-1 normalized
- Impact: Based on affected surface area
- Urgency: Based on exposure and risk

FINAL PRIORITY = SCORE / 10 (normalized to 0-1)
```

### Impact Calculation

```python
def calculate_impact(finding: UnifiedFinding) -> float:
    impact = 0.0

    # Security findings have high impact
    if finding.category == 'security':
        impact += 0.3

    # Files in critical paths
    critical_paths = ['auth', 'payment', 'user', 'admin']
    if any(path in finding.location.file for path in critical_paths):
        impact += 0.2

    # Shared/common code
    if 'utils' in finding.location.file or 'shared' in finding.location.file:
        impact += 0.2  # Bug here affects many places

    # Entry points
    if 'index' in finding.location.file or 'main' in finding.location.file:
        impact += 0.1

    # Multiple agents reported
    if len(finding.sources) > 1:
        impact += 0.1 * len(finding.sources)

    # Has correlated findings
    if finding.relatedFindings:
        impact += 0.1

    return min(impact, 1.0)  # Cap at 1.0
```

### Sorting Order

```
1. P0 (Critical) - Immediate action required
2. P1 (High) - Fix soon
3. P2 (Medium) - Plan to fix
4. P3 (Low/Info) - Nice to fix

Within same priority:
1. Higher confidence first
2. Higher impact first
3. More sources (agents agreed) first
4. More correlations first
```

---

## Stage 7: PRESENT

### Report Structure

```markdown
## Swarm Turbo Report

**Execution Summary**
- Agents: [count] deployed
- Findings: [total] total | [critical] critical | [high] high
- Coverage: [files] files analyzed
- Confidence: [average]%

---

### 🔴 Critical (P0) - Immediate Action

[Detailed findings with full context]

---

### 🟠 High Priority (P1)

[Table format for efficiency]

---

### 🟡 Medium Priority (P2)

[Condensed table]

---

### Cross-Domain Insights

[Correlation analysis]

---

### Conflicts Resolved

[Resolution log]

---

### Action Items

[Prioritized checklist]

---

### Coverage Report

[What was/wasn't analyzed]
```

### Presentation Rules

```
P0 FINDINGS:
- Full details: location, issue, impact, fix
- Include code snippets if available
- Show which agents found it
- Link to related findings

P1 FINDINGS:
- Table format: Location | Issue | Fix
- Group by category
- Include confidence

P2 FINDINGS:
- Condensed table
- Group similar findings
- May summarize ("5 similar type issues")

P3 FINDINGS:
- Count only
- "12 low-priority items (see appendix)"
- Available on request

CORRELATIONS:
- Show attack chains
- Highlight root causes
- Note patterns ("3 instances of missing validation")

COVERAGE:
- Files analyzed
- Files skipped and why
- Agents that failed
```

---

## Advanced Features

### Confidence Scoring

```
CONFIDENCE FACTORS:

1. Agent expertise match (+0.2)
   sast-analyst finding security issue = high confidence
   backend-architect finding CSS issue = lower confidence

2. Multiple agents agree (+0.3 per additional agent)
   If 3 agents report same issue = high confidence

3. Specific vs vague (+0.2)
   "SQL injection at line 45" > "potential security issue"

4. Evidence provided (+0.2)
   Finding includes code snippet/example = higher confidence

5. Known pattern match (+0.1)
   Matches known vulnerability pattern = higher confidence

CONFIDENCE = base(0.5) + factors (capped at 1.0)
```

### Pattern Detection

```
RECURRING PATTERNS:

After synthesis, detect patterns across findings:

1. Missing validation (3 instances)
   → auth.ts:45, users.ts:23, api.ts:89
   → Root cause: No input validation middleware

2. Error handling (5 instances)
   → Multiple files missing try/catch
   → Recommendation: Add global error boundary

3. Type safety (8 instances)
   → Extensive `any` usage
   → Recommendation: Enable strict mode

Present patterns as architectural recommendations.
```

### Quality Metrics

```
REPORT QUALITY METRICS:

1. Coverage Score
   = (files analyzed / total files in scope) × 100

2. Confidence Score
   = average(finding.confidence for all findings)

3. Agreement Score
   = (findings with 2+ agents) / total findings

4. Completeness Score
   = (domains covered / domains detected) × 100

Report these metrics in summary.
```

---

## Output Templates

### Executive Summary

```markdown
## Executive Summary

**Risk Level:** 🔴 HIGH (2 critical vulnerabilities found)

**Key Findings:**
- SQL injection vulnerability in authentication (P0)
- Missing rate limiting on login endpoint (P0)
- 5 high-priority issues require attention

**Recommended Actions:**
1. Immediately fix SQL injection (estimated: 30min)
2. Add rate limiting to auth endpoints (estimated: 1hr)
3. Schedule time for P1 fixes

**Coverage:** 47 files analyzed, 95% of backend covered
**Confidence:** 87% average confidence score
```

### Detailed Finding

```markdown
### Finding: SQL Injection in Authentication

**ID:** F-001 | **Priority:** P0 (Critical) | **Confidence:** 95%

**Location:** [server/auth/login.ts:45](server/auth/login.ts#L45)

**Issue:**
User input is directly interpolated into SQL query without parameterization,
allowing arbitrary SQL execution.

**Impact:**
- Full database access
- Data exfiltration possible
- Account takeover risk

**Agents:** sast-analyst ✓, api-security-expert ✓, backend-architect ✓

**Recommendation:**
```typescript
// Before (vulnerable)
const user = await db.query(`SELECT * FROM users WHERE email = '${email}'`);

// After (secure)
const user = await db.query('SELECT * FROM users WHERE email = $1', [email]);
```

**Related:** F-003 (missing input validation), F-007 (no prepared statements)
```

### Correlation Report

```markdown
## Cross-Domain Correlations

### Attack Chain: Authentication Bypass

```
┌─────────────────────────────────────────────────────────────────┐
│  1. No rate limiting (api-security)                             │
│     └─→ 2. SQL injection (sast-analyst)                         │
│          └─→ 3. Session fixation (backend-architect)            │
│               └─→ RESULT: Full account takeover possible        │
└─────────────────────────────────────────────────────────────────┘
```

**Root Cause:** Missing security middleware layer
**Fix:** Add authentication middleware with validation + rate limiting + session rotation
```

---

## Error Handling

### Agent Failure

```
IF agent failed:
  1. Mark findings as INCOMPLETE for that domain
  2. Note in coverage report
  3. Suggest re-run command
  4. Proceed with available findings

Output:
"⚠️ Backend agent failed (timeout). Backend coverage incomplete.
 Re-run: /swarm-turbo backend-only server/**"
```

### No Findings

```
IF no findings from any agent:
  1. Verify agents ran correctly
  2. Check scope wasn't too narrow
  3. Report "No issues found" with confidence level
  4. Note what WAS checked

Output:
"✅ No issues found in scope.
 Analyzed: 23 files, 4 domains
 Agents: sast-analyst, backend-architect, frontend-developer
 Confidence: 78%
 Note: This doesn't guarantee absence of issues."
```

### Conflicting Everything

```
IF most findings have conflicts:
  1. Flag as "High Uncertainty"
  2. Present both perspectives
  3. Recommend focused manual review
  4. Consider MESH mode for cross-validation

Output:
"⚠️ High uncertainty: Agents frequently disagreed.
 Recommended: Manual review or cross-validation swarm."
```
