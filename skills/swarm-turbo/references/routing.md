# Routing

From a request to a roster, by score rather than by feel. This file is the **single owner** of domain detection, weights, thresholds, and mandatory-inclusion rules.

Every agent named here is from the verified snapshot in `agents.md`. If Phase 0 discovery does not return it in this session, substitute `general-purpose` plus the matching persona.

---

## 1. Procedure

1. **Collect evidence** from three independent sources: the request text, the file/extension evidence, and the directory evidence.
2. **Score each domain** with the weights in section 3. Sources are additive; a domain confirmed by two sources is much stronger than one confirmed by keyword alone.
3. **Apply modifiers** (section 4).
4. **Apply thresholds** (section 5) to get the active domain set.
5. **Apply mandatory inclusions** (section 6). These override the thresholds.
6. **Cap the roster** by the engine choice in `patterns.md`.
7. If the top two domains are within 0.3 of each other and lead to incompatible rosters, **ask** with `AskUserQuestion` rather than guessing.

Explicit evidence beats inference. If the user says "security audit of the payments module", the security domain is active at 1.0 regardless of what the file extensions suggest.

---

## 2. Evidence sources

### 2a. Request keywords

| Domain | Keywords |
|---|---|
| Debugging | debug, error, bug, trace, stack, crash, exception, fails, flaky, regression, repro |
| Architecture | architecture, design, pattern, module, layer, boundary, coupling, refactor, structure |
| API | api, endpoint, rest, graphql, route, controller, handler, contract, versioning |
| Frontend | react, component, ui, state, hook, render, dom, bundle, hydration |
| Data | schema, migration, index, query, n+1, transaction, orm, partition |
| Infrastructure | deploy, release, rollback, pipeline, ci, cd, terraform, kubernetes, container, canary |
| Security | vulnerability, cve, injection, xss, csrf, ssrf, auth, jwt, oauth, session, token, secret, sanitize, owasp, compliance, gdpr, lgpd, pci, hipaa, soc2 |
| Performance | slow, latency, p95, throughput, memory, leak, profile, hot path, cache |
| Testing | test, coverage, tdd, fixture, mock, e2e, integration |
| AI / LLM | llm, prompt, embedding, rag, vector, agent, chain, token window, retrieval |
| Documentation | document, readme, adr, diagram, tutorial, reference, changelog |

### 2b. File and configuration evidence

Configuration files carry the strongest language signal - one `Cargo.toml` outranks a hundred `.md` files.

| Priority | Evidence | Reads as |
|---|---|---|
| 1 | `package.json`, `tsconfig.json` | JS/TS ecosystem |
| 1 | `pyproject.toml`, `requirements.txt`, `manage.py` | Python; `manage.py` implies Django |
| 1 | `Cargo.toml` / `go.mod` / `pom.xml` / `build.gradle` / `*.csproj` | Rust / Go / Java / JVM / .NET |
| 1 | `Dockerfile`, `docker-compose.yml`, `*.tf`, `Chart.yaml` | Infrastructure |
| 1 | `.github/workflows/`, `Jenkinsfile`, `.gitlab-ci.yml` | CI/CD |
| 2 | Source-extension distribution | Primary language = most common; secondary if >20% of files |
| 3 | Content patterns: imports, decorators, framework calls | Framework identification |

Extension to domain: `.py` Python - `.ts`/`.tsx` TypeScript - `.js`/`.jsx` JavaScript - `.rs` Rust - `.go` Go - `.java`/`.kt`/`.scala` JVM - `.cs` .NET - `.rb` Ruby - `.php` PHP - `.sql` Data - `.tf`/`.yaml` in `k8s/`, `helm/`, `infra/` Infrastructure - `.sh`/`.ps1` Shell.

### 2c. Directory evidence

| Directory pattern | Domain |
|---|---|
| `server/`, `backend/`, `api/`, `services/` | Backend + API |
| `client/`, `frontend/`, `web/`, `app/`, `components/` | Frontend |
| `auth/`, `security/`, `identity/`, `session/` | Security (mandatory, see section 6) |
| `db/`, `models/`, `migrations/`, `drizzle/`, `prisma/`, `alembic/` | Data |
| `infra/`, `terraform/`, `k8s/`, `helm/`, `deploy/`, `.github/workflows/` | Infrastructure |
| `test/`, `tests/`, `__tests__/`, `spec/`, `e2e/` | Testing |
| `ml/`, `ai/`, `agents/`, `prompts/`, `rag/` | AI/LLM |
| `docs/`, `adr/` | Documentation |

---

## 3. Weights

```
1.0  EXPLICIT   named domain, framework or technology
                "security audit", "kubernetes", "the FastAPI service"
                explicit intent: "find vulnerabilities", "why is p95 slow"

0.6  IMPLIED    domain nouns without an explicit ask
                "backend", "the API", "our database"
                generic actions: review, check, analyze, improve

0.3  WEAK       generic or ambiguous
                "code", "this file", "look at", "help with"

     BOOST      "comprehensive", "full", "complete", "every", "all",
                "audit", "deep", "exhaustive"          -> see section 4

     DAMPEN     "quick", "fast", "brief", "just", "only", "sanity check"
                                                       -> see section 4
```

Combination: `domain_score = max(keyword_weight, file_weight, directory_weight) + 0.3 x (confirming sources beyond the first)`. Cap at 1.5. BOOST and DAMPEN do not multiply the score - they change the roster ceiling and the verification depth, in section 4.

So two independent 0.6 signals reach 0.9 and a single isolated 1.0 stays at 1.0: close enough that the tie-break in step 7 applies. Three confirming 0.6 signals reach 1.2 and win outright. That is the behaviour you want - one strong word is often rhetorical, while agreement between text, files and layout rarely is.

---

## 4. Modifiers

| Modifier | Effect |
|---|---|
| BOOST present | Roster ceiling +50%, verification depth up one level (single verifier becomes 3-vote) |
| DAMPEN present | Roster ceiling halved, minimum 1, verification still required |
| A path or glob is given | Domain scores from directory evidence gain +0.3; unrelated domains lose 0.3 |
| A diff, PR or branch is named | Scope is the changed files. Score the change, not the repository |
| The user names agents explicitly | Their list wins. Add only mandatory-inclusion agents, and say why |

---

## 5. Thresholds

| Score | Meaning |
|---|---|
| `>= 1.0` | Primary domain. Always staffed. |
| `0.6 - 0.99` | Secondary. Staffed if the engine's roster ceiling allows. |
| `0.3 - 0.59` | Tertiary. Staffed only under BOOST, or if the scope is small enough to be cheap. |
| `< 0.3` | Not staffed. Mention it as an uncovered area in the report if it was plausibly in scope. |

Zero domains above 0.6 means the request is under-specified. Do one `Explore` pass at `quick` thoroughness, re-score with the evidence it returns, and only then propose a roster. That is the ADAPTIVE mode in `patterns.md`.

---

## 6. Mandatory inclusions - override the thresholds

A security reviewer joins the roster whenever the scope touches any of these. This is the single authoritative list. It has exactly one documented exception, stated at the end of this section; nothing else in this skill may narrow it.

**Path and filename triggers**

```
**/auth/**            **/login/**          **/session/**       **/identity/**
**/security/**        **/permissions/**    **/rbac/**          **/acl/**
**/middleware/**      **/api/**            **/routes/**        **/controllers/**
**/upload/**          **/download/**       **/files/**         **/storage/**
**/payment*/**        **/billing/**        **/checkout/**      **/webhook*/**
**/admin/**           **/crypto/**         **/secrets/**       **/keys/**
.env*                 *.pem  *.key  *.p12  *.jks
Dockerfile*           docker-compose*      **/.github/workflows/**
**/migrations/**      **/serializers/**    **/deserializ*/**
```

**Content triggers** - any of these in scoped files:

```
eval(  exec(  Function(  child_process  subprocess  os.system  shell=True
pickle.loads  yaml.load(  Marshal.load  ObjectInputStream  JSON.parse(location
dangerouslySetInnerHTML  innerHTML  document.write  v-html
raw SQL string concatenation  f-string in a query  ORM .raw(  .extra(
jwt.decode(  verify=False  verify_signature: False  rejectUnauthorized: false
localStorage  sessionStorage  document.cookie
password  secret  api_key  token  private_key  credential
```

**Intent triggers** - the request itself mentions: audit, vulnerability, compliance, penetration, hardening, exposure, breach, sensitive data, PII, or any named regime (OWASP, GDPR, LGPD, PCI, HIPAA, SOC2).

Staff with `security-auditor` (scoped id preferred: `security-scanning:security-auditor` or `comprehensive-review:security-auditor`, both opus) and add `backend-security-coder` when the scope includes input handling or authentication code. Details in `security.md`.

**Second mandatory inclusion**: any swarm that will **write** to files gets a reviewer that did not write them. Self-review by the author agent is not review.

**The one permitted narrowing.** Under DAMPEN, with a scope of a single file, the security reviewer may be collapsed into a security *question* inside the single agent's brief instead of a separate agent - but only if you say in the result that you did, and why. Everything else in this skill is forbidden from narrowing the trigger list.

---

## 7. Domain to roster

Every name below was returned by discovery on this machine on 2026-07-29. Re-verify in Phase 0; if one is missing, a plugin was disabled since then - substitute `general-purpose` with the persona from `agents.md` section 5 and say in the report that it was a persona, not a specialist.

| Domain | Primary | Support |
|---|---|---|
| Debugging | `debugger` | `error-detective`, `Explore` |
| Incident / production | `incident-responder` | `devops-troubleshooter`, `error-detective`, `observability-engineer` |
| Architecture | `architect-review` | `backend-architect`, `code-architect` |
| API design | `backend-architect` | `graphql-architect`, `api-documenter` |
| Backend implementation | `backend-architect` | `event-sourcing-architect`, `temporal-python-pro` |
| Python | `python-pro` | `django-pro`, `fastapi-pro` |
| TypeScript / JavaScript | `typescript-pro` | `javascript-pro`, `type-design-analyzer` |
| Systems (Rust, Go, C, C++) | `rust-pro` / `golang-pro` / `c-pro` / `cpp-pro` | `performance-engineer` |
| JVM / .NET | `java-pro` / `scala-pro` / `csharp-pro` | `architect-review` |
| Functional (Elixir, Haskell) | `elixir-pro` / `haskell-pro` | `architect-review` |
| Shell | `bash-pro` | `posix-shell-pro` |
| Frontend | `frontend-developer` | `typescript-pro`, `ui-designer`, `accessibility-expert` |
| Mobile | `mobile-developer` | `ios-developer`, `flutter-expert`, `mobile-security-coder` |
| Design system / a11y | `design-system-architect` | `ui-ux-designer`, `accessibility-expert` |
| Data / schema | `database-architect` | `database-optimizer`, `sql-pro`, `database-admin` |
| Data pipelines | `data-engineer` | `database-architect`, `sql-pro` |
| ML / MLOps | `ml-engineer` | `mlops-engineer`, `data-scientist` |
| Performance | `performance-engineer` | `observability-engineer`, `database-optimizer` |
| Security | `security-auditor` | `backend-security-coder`, `frontend-security-coder`, `mobile-security-coder`, `threat-modeling-expert` |
| Reverse engineering | `reverse-engineer` | `malware-analyst`, `firmware-analyst` |
| Testing | `test-automator` | `tdd-orchestrator`, `pr-test-analyzer` |
| Code quality | `code-reviewer` (scoped) | `code-simplifier`, `silent-failure-hunter`, `type-design-analyzer` |
| Refactoring / legacy | `legacy-modernizer` | `code-simplifier`, `architect-review` |
| Kubernetes | `kubernetes-architect` | `service-mesh-expert`, `network-engineer` |
| Cloud / IaC | `cloud-architect` | `terraform-specialist`, `hybrid-cloud-architect`, `network-engineer` |
| CI/CD / deployment | `deployment-engineer` (use the `inherit` id, not haiku) | `devops-troubleshooter`, `terraform-specialist` |
| AI / LLM | `ai-engineer` | `prompt-engineer`, `vector-database-engineer` |
| Documentation | `docs-architect` | `api-documenter`, `reference-builder`, `tutorial-engineer`, `mermaid-expert` |
| Skills / plugins | `skill-reviewer` | `plugin-validator`, `agent-creator` |

Language routing is now specialist-first: pick from the file evidence in section 2b rather than defaulting to `general-purpose`. The remaining language gaps are Ruby, PHP, Julia and embedded ARM - see `agents.md` section 4.

---

## 8. Worked examples

**"review the auth module"**

- Keywords: `auth` -> Security 1.0. `review` -> Code quality 0.6.
- Directory: `**/auth/**` -> Security confirmed, second source, +0.2 -> 1.2.
- Mandatory inclusion fires on the path.
- Roster: `security-auditor` (opus), `backend-security-coder`, `code-reviewer` (scoped), `Explore` for the boundary map.
- Engine: 4 agents, one wave, direct `Agent` fan-out.

**"comprehensive audit of the whole repo"**

- BOOST present, no scope narrowing. No single domain dominates.
- The word **audit** is an intent trigger (section 6), so `security-auditor` is in the roster before anything else is decided.
- Otherwise zero domains above 0.6 from text alone -> ADAPTIVE for the rest. One `Explore` at `very thorough` first.
- Re-score from what it returns. Unit count will be large -> `Workflow`, not hand fan-out.
- Verification is 3-vote because BOOST raised the depth.

**"why is the checkout endpoint slow"**

- Keywords: `slow` -> Performance 1.0; `endpoint` -> API 0.6.
- Path `checkout` hits a mandatory security trigger, so a security reviewer joins even though the user asked about latency. Say why in the proposal - do not smuggle it in.
- Roster: `performance-engineer`, `database-optimizer`, `backend-architect`, `security-auditor` (narrow brief: only flag issues on the paths the perf work would touch).

**"quick look at the migration script"**

- DAMPEN present -> ceiling halved. Scope is one file.
- `**/migrations/**` is a mandatory trigger. This is exactly the case section 6 permits collapsing: one `general-purpose` agent with a data-migration persona **and an explicit security question in its brief**.
- Say in the result that the security review was folded into the single agent because the scope was one file and the request was scoped down, and offer the full review if they want it.
