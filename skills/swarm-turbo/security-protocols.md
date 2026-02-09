# Security Protocols v3.0 - Security-First Execution

> **Mandatory security measures for swarm operations**

---

## Core Principles

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    SECURITY-FIRST PRINCIPLES                            │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  1. SECURITY ALWAYS WINS                                                │
│     Security recommendations override all other considerations          │
│                                                                         │
│  2. MANDATORY INCLUSION                                                 │
│     Security agents are auto-included when touching sensitive code      │
│                                                                         │
│  3. VETO POWER                                                          │
│     Security agents can veto insecure recommendations                   │
│                                                                         │
│  4. SENSITIVE DATA PROTECTION                                           │
│     Never expose secrets, credentials, or PII in reports                │
│                                                                         │
│  5. DEFENSE IN DEPTH                                                    │
│     Multiple security agents for comprehensive coverage                 │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## Security Agent Hierarchy

```
┌─────────────────────────────────────────────────────────────────┐
│  SECURITY AGENT HIERARCHY                                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  TIER 1: COMPREHENSIVE (always include for security audits)     │
│  └── sast-analyst                                               │
│      └── Static analysis, vulnerability scanning                │
│                                                                 │
│  TIER 2: SPECIALIZED (based on scope)                           │
│  ├── api-security-expert                                        │
│  │   └── API-specific: auth, rate limiting, CORS                │
│  ├── frontend-security-expert                                   │
│  │   └── Client-side: XSS, CSRF, storage, CSP                   │
│  └── compliance-auditor                                         │
│      └── Regulatory: OWASP, GDPR, SOC2, HIPAA                   │
│                                                                 │
│  TIER 3: INFRASTRUCTURE (for infra reviews)                     │
│  ├── kubernetes-architect (K8s security)                        │
│  ├── aws/azure/gcp-architect (cloud security)                   │
│  └── cicd-engineer (pipeline security)                          │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## Mandatory Security Agent Rules

### Auto-Inclusion Triggers

```
ALWAYS include sast-analyst when scope includes:

FILES:
├── */auth/*
├── */login*
├── */password*
├── */session*
├── */token*
├── */credential*
├── */secret*
├── */permission*
├── */role*
├── */admin*
├── */user*
├── *.env*
├── */config/*
├── */api/*
├── */middleware/*
├── */database/*
├── */upload*
├── */payment*
├── */checkout*
└── */oauth*

KEYWORDS:
├── auth, authentication, authorization
├── login, logout, session
├── password, credential, secret, key
├── token, jwt, oauth, bearer
├── permission, role, access, rbac
├── validate, sanitize, escape
├── encrypt, decrypt, hash
├── sql, query, database
├── upload, download, file
├── payment, credit card, billing
├── user, profile, personal
└── admin, superuser, root

CODE PATTERNS:
├── SQL queries (SELECT, INSERT, UPDATE, DELETE)
├── User input handling (req.body, req.params, req.query)
├── File operations (fs.readFile, fs.writeFile)
├── External API calls (fetch, axios)
├── Cryptographic operations
├── Session manipulation
├── Cookie handling
└── HTML rendering (innerHTML, dangerouslySetInnerHTML)
```

### Specialized Agent Triggers

```
INCLUDE api-security-expert when:
├── API routes/endpoints in scope
├── Authentication/authorization logic
├── Rate limiting configuration
├── CORS configuration
├── API gateway/middleware
└── tRPC/GraphQL resolvers

INCLUDE frontend-security-expert when:
├── React/Vue/Angular components handling user data
├── Form inputs and validation
├── Client-side storage (localStorage, sessionStorage)
├── Third-party scripts
├── Iframe embedding
└── Content Security Policy

INCLUDE compliance-auditor when:
├── User data processing
├── PII handling
├── Payment processing
├── Healthcare data (HIPAA)
├── European users (GDPR)
├── Logging/audit trails
└── Data retention/deletion
```

---

## Security Veto Protocol

### How Veto Works

```
┌─────────────────────────────────────────────────────────────────┐
│  SECURITY VETO PROTOCOL                                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  DURING SYNTHESIS:                                              │
│                                                                 │
│  1. Security agent findings are processed first                 │
│  2. For each non-security recommendation:                       │
│     a. Check if it conflicts with security findings             │
│     b. Check if it introduces new vulnerabilities               │
│     c. If either true → VETO                                    │
│  3. Vetoed recommendations are:                                 │
│     a. Marked as REJECTED                                       │
│     b. Logged with reason                                       │
│     c. Replaced with secure alternative if available            │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### Veto Conditions

```python
def check_veto(security_finding: Finding, other_recommendation: Recommendation) -> VetoResult:
    veto_conditions = [
        # Direct conflicts with security recommendations
        lambda: conflicts_with(security_finding, other_recommendation),

        # Introduces known vulnerability patterns
        lambda: introduces_vulnerability(other_recommendation),

        # Weakens existing security controls
        lambda: weakens_security(other_recommendation),

        # Exposes sensitive data
        lambda: exposes_sensitive_data(other_recommendation),

        # Bypasses authentication/authorization
        lambda: bypasses_auth(other_recommendation),

        # Disables security features
        lambda: disables_security_feature(other_recommendation),
    ]

    for condition in veto_conditions:
        if condition():
            return VetoResult(
                vetoed=True,
                reason=get_veto_reason(condition),
                alternative=suggest_secure_alternative(other_recommendation)
            )

    return VetoResult(vetoed=False)
```

### Common Veto Scenarios

| Recommendation | Veto Reason | Secure Alternative |
|----------------|-------------|-------------------|
| "Disable CSRF for simplicity" | CSRF protection required | Implement CSRF tokens properly |
| "Use localStorage for tokens" | XSS vulnerability | Use httpOnly cookies |
| "Skip validation for speed" | Injection risk | Add efficient validation |
| "Use eval for dynamic code" | Code injection | Use safe alternatives |
| "Log full request body" | Sensitive data exposure | Sanitize before logging |
| "Disable CORS for development" | Security bypass | Configure proper origins |
| "Use MD5 for passwords" | Weak hashing | Use bcrypt/argon2 |

---

## Sensitive Data Protection

### Never Expose

```
NEVER include in reports:

SECRETS:
├── API keys
├── Database credentials
├── JWT secrets
├── Encryption keys
├── OAuth client secrets
├── Cloud credentials
└── Private keys

PERSONAL DATA:
├── Real email addresses
├── Phone numbers
├── Physical addresses
├── Social security numbers
├── Credit card numbers
├── Health information
└── Any PII from logs/DB

INTERNAL:
├── Full internal URLs
├── IP addresses (unless relevant)
├── Server paths (unless relevant)
├── Database schemas with real data
└── Production configuration details
```

### Sanitization Rules

```
WHEN reporting findings:

1. Replace actual secrets with placeholders:
   WRONG: "API key 'sk-1234abc' found in code"
   RIGHT: "API key found in code: [REDACTED]"

2. Use generic examples:
   WRONG: "User john@company.com's password exposed"
   RIGHT: "User credentials exposed in logs"

3. Reference locations, not content:
   WRONG: "Database password is 'mypassword123'"
   RIGHT: "Hardcoded database password at config.ts:45"

4. Generalize paths when not essential:
   WRONG: "Found in /home/john/projects/secret-project/..."
   RIGHT: "Found in project configuration file"
```

---

## Security Scanning Protocol

### Pre-Scan Checklist

```
BEFORE dispatching security agents:

□ Define clear scope boundaries
□ Identify sensitive areas to focus on
□ Check for known vulnerability types in tech stack
□ Note any existing security tools in use
□ Understand compliance requirements
```

### Security Agent Prompts

#### SAST Analyst

```markdown
You are a SAST Analyst performing comprehensive static security analysis.

## Scope
[specific files/directories]

## Scan Priority (OWASP Top 10)
1. **A01: Broken Access Control**
   - Missing authorization checks
   - IDOR vulnerabilities
   - Privilege escalation

2. **A02: Cryptographic Failures**
   - Weak encryption
   - Hardcoded secrets
   - Insecure random generation

3. **A03: Injection**
   - SQL injection
   - Command injection
   - XSS (reflected, stored, DOM)

4. **A04: Insecure Design**
   - Missing security controls
   - Business logic flaws

5. **A05: Security Misconfiguration**
   - Default credentials
   - Verbose errors
   - Missing security headers

6. **A06: Vulnerable Components**
   - Outdated dependencies
   - Known CVEs

7. **A07: Auth Failures**
   - Weak passwords allowed
   - Missing brute force protection
   - Session fixation

8. **A08: Data Integrity**
   - Insecure deserialization
   - Missing integrity checks

9. **A09: Logging Failures**
   - Sensitive data in logs
   - Missing audit trails

10. **A10: SSRF**
    - Unvalidated URLs
    - Internal service exposure

## Output Format
| Severity | CWE | Location | Vulnerability | Evidence | Fix |
|----------|-----|----------|---------------|----------|-----|
| CRITICAL | CWE-89 | file:line | SQL Injection | Pattern found | Parameterized query |

## Rules
- NEVER include actual secret values
- Reference file:line, not full paths
- Include CWE IDs when applicable
- Provide specific fix recommendations
- Maximum 500 tokens output
```

#### API Security Expert

```markdown
You are an API Security Expert reviewing API implementations.

## Scope
[API routes/endpoints]

## Analysis Focus
1. **Authentication**
   - Token validation
   - Session management
   - Password policies

2. **Authorization**
   - Role-based access
   - Resource ownership checks
   - Privilege boundaries

3. **Input Validation**
   - Schema validation
   - Type checking
   - Size limits

4. **Rate Limiting**
   - Endpoint protection
   - User-based limits
   - IP-based limits

5. **Error Handling**
   - No sensitive data in errors
   - Consistent error format
   - Proper status codes

6. **CORS Configuration**
   - Allowed origins
   - Credentials handling
   - Preflight caching

## Output Format
| Severity | Endpoint | Vulnerability | Impact | Fix |
|----------|----------|---------------|--------|-----|

## Rules
- Test each endpoint mentally
- Consider authentication bypass scenarios
- Check for BOLA/IDOR patterns
- Maximum 500 tokens output
```

---

## Security Severity Classification

```
┌─────────────────────────────────────────────────────────────────┐
│  SECURITY SEVERITY CLASSIFICATION                               │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  CRITICAL (P0) - Immediate exploitation possible                │
│  ├── SQL/Command injection with no mitigation                   │
│  ├── Authentication bypass                                      │
│  ├── Remote code execution                                      │
│  ├── Hardcoded production secrets in code                       │
│  └── Unauthenticated admin access                               │
│                                                                 │
│  HIGH (P1) - Significant risk, exploit requires effort          │
│  ├── Stored XSS                                                 │
│  ├── CSRF on sensitive actions                                  │
│  ├── Broken access control (IDOR)                               │
│  ├── Weak cryptography in use                                   │
│  └── Missing rate limiting on auth                              │
│                                                                 │
│  MEDIUM (P2) - Limited impact or requires conditions            │
│  ├── Reflected XSS                                              │
│  ├── Information disclosure                                     │
│  ├── Missing security headers                                   │
│  ├── Verbose error messages                                     │
│  └── Session fixation                                           │
│                                                                 │
│  LOW (P3) - Minimal impact, defense in depth                    │
│  ├── Missing HSTS                                               │
│  ├── Cookie without secure flag (with HTTPS)                    │
│  ├── Clickjacking potential (low-value pages)                   │
│  └── Information disclosure (non-sensitive)                     │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## Security Report Format

### Executive Summary

```markdown
## Security Assessment Summary

**Risk Level:** 🔴 CRITICAL | 🟠 HIGH | 🟡 MEDIUM | 🟢 LOW

**Critical Findings:** [count] - Require immediate attention
**High Findings:** [count] - Fix within [timeframe]
**Other:** [count] medium/low findings

**Top Risks:**
1. [Most critical issue - one line]
2. [Second most critical - one line]
3. [Third - one line]

**Compliance Status:**
- OWASP Top 10: [X/10 categories clean]
- [Other relevant standards]
```

### Detailed Vulnerability Report

```markdown
### VULN-001: SQL Injection in User Authentication

**Severity:** 🔴 CRITICAL
**CWE:** CWE-89 (SQL Injection)
**CVSS:** 9.8 (Critical)

**Location:** [server/auth/login.ts:45](server/auth/login.ts#L45)

**Description:**
User-supplied email parameter is directly concatenated into SQL query
without sanitization or parameterization.

**Attack Vector:**
```
POST /api/login
{ "email": "' OR '1'='1", "password": "anything" }
```

**Impact:**
- Full database read/write access
- Authentication bypass
- Potential for data exfiltration
- Account takeover

**Evidence:**
```typescript
// Vulnerable code pattern detected
const user = db.query(`SELECT * FROM users WHERE email = '${email}'`);
```

**Remediation:**
```typescript
// Use parameterized queries
const user = db.query('SELECT * FROM users WHERE email = $1', [email]);
```

**Verification:**
- [ ] Fix implemented
- [ ] No similar patterns in codebase
- [ ] Security test added

**Agents:** sast-analyst ✓, api-security-expert ✓
```

---

## Compliance Checklists

### OWASP Top 10 Checklist

```
□ A01: Broken Access Control
  □ Authorization checks on all endpoints
  □ Deny by default
  □ Rate limiting on sensitive actions
  □ CORS properly configured

□ A02: Cryptographic Failures
  □ No hardcoded secrets
  □ Strong encryption algorithms
  □ Secure key management
  □ HTTPS enforced

□ A03: Injection
  □ Parameterized queries
  □ Input validation
  □ Output encoding
  □ Content Security Policy

□ A04: Insecure Design
  □ Threat modeling done
  □ Security requirements defined
  □ Secure design patterns

□ A05: Security Misconfiguration
  □ Security headers set
  □ Error handling doesn't leak info
  □ Unnecessary features disabled
  □ Default credentials changed

□ A06: Vulnerable Components
  □ Dependencies up to date
  □ No known CVEs
  □ Component inventory maintained

□ A07: Auth Failures
  □ Strong password policy
  □ Brute force protection
  □ Secure session management
  □ MFA available

□ A08: Data Integrity
  □ Digital signatures where needed
  □ Integrity checks on critical data
  □ Safe deserialization

□ A09: Logging Failures
  □ Security events logged
  □ No sensitive data in logs
  □ Log integrity protected

□ A10: SSRF
  □ URL validation
  □ Allow-list for external calls
  □ Network segmentation
```

---

## Incident Response

### Security Finding Escalation

```
WHEN critical vulnerability found:

1. IMMEDIATE (during synthesis):
   - Flag as P0/CRITICAL
   - Move to top of report
   - Add urgent warning

2. REPORT FORMAT:
   ⚠️ CRITICAL SECURITY FINDING
   [Details]
   Immediate action required.

3. RECOMMENDATIONS:
   - Suggest immediate mitigation
   - Identify affected users/data
   - Recommend disclosure timeline
   - Note if already exploited
```

### False Positive Handling

```
IF finding might be false positive:

1. Mark confidence as MEDIUM or LOW
2. Note the uncertainty
3. Provide verification steps
4. Don't suppress - let human verify

Example:
"[MEDIUM CONFIDENCE] Potential SQL injection at db.ts:45.
 Pattern matches injection risk, but may be using parameterized query.
 Verify: Check if ORM handles parameterization."
```

---

## Best Practices

### DO

- ✅ Always include security agents for sensitive code
- ✅ Report all findings, even low severity
- ✅ Provide specific, actionable fixes
- ✅ Include CWE/CVE references
- ✅ Verify with multiple security agents
- ✅ Escalate critical findings clearly
- ✅ Suggest defense-in-depth measures

### DON'T

- ❌ Ever expose actual secrets or credentials
- ❌ Suppress findings to make reports cleaner
- ❌ Override security for convenience
- ❌ Skip security agents to save time
- ❌ Provide exploit code (describe, don't enable)
- ❌ Assume "it's just internal" means secure
- ❌ Ignore low-severity findings entirely
