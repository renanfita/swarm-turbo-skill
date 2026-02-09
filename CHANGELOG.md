# Changelog

All notable changes to Swarm Turbo will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [3.0.0] - 2026-02-09 - TURBO RELEASE

### Added

#### Agent System
- **36+ specialized agents** from 24 globally installed plugins
- **15 language specialists** (Python, TypeScript, JavaScript, Rust, Go, C++, Java, Kotlin, Scala, Bash, PowerShell, Haskell, Elixir, Django, FastAPI)
- **6 development agents** (debug-strategist, backend-architect, api-developer, frontend-developer, mobile-developer, cross-platform-architect)
- **8 infrastructure agents** (deployment-engineer, validation-specialist, kubernetes-architect, aws/azure/gcp-architect, cicd-engineer)
- **4 security agents** (sast-analyst, compliance-auditor, api-security-expert, frontend-security-expert)
- **4 AI/ML agents** (llm-developer, agent-coordinator, context-optimizer, mlops-engineer)

#### Orchestration
- **5 orchestration modes:** SINGLE, PARALLEL, HIERARCHICAL, ADAPTIVE, MESH
- **Hierarchical swarm patterns** with multi-wave execution and context passing
- **Adaptive mode** for dynamic agent selection based on exploration
- **MESH mode** for high-stakes cross-validation
- Increased max parallel agents from 5 to 8

#### Intelligence
- **Intelligent Domain Router** with AI-powered agent selection
- **Multi-dimensional analysis:** keywords, file patterns, language detection
- **Automatic security agent inclusion** when touching sensitive code
- **Git context analysis** (commits, staged changes, branch names)
- **Project structure inference** (monorepo detection, framework detection)

#### Security
- **Security-first protocols** with mandatory inclusion rules
- **Security veto power** - security agents can reject insecure recommendations
- **Sensitive data protection** with automatic sanitization
- **OWASP Top 10** focused security scanning
- **Compliance checks** (GDPR, SOC2, HIPAA, PCI)

#### Synthesis
- **7-stage synthesis pipeline:** Collect, Normalize, Deduplicate, Correlate, Conflict, Prioritize, Present
- **Cross-domain correlation** - links related findings across different domains
- **Advanced conflict resolution** with 5-level hierarchy
- **Semantic deduplication** - finds similar issues with different descriptions
- **Attack chain detection** - identifies combined vulnerabilities

#### Documentation
- **Comprehensive documentation** across 7 specialized modules
- **agent-matrix.md** - Complete registry of all 36+ agents with optimal prompts
- **domain-router.md** - Intelligent routing algorithm and keyword weights
- **orchestration-patterns.md** - 5 orchestration modes + 6 specialized patterns
- **synthesis-engine.md** - Multi-stage synthesis with conflict resolution
- **security-protocols.md** - Security-first execution rules
- **optimization-guide.md** - Performance tuning and token management
- **INSTALL.md** - Detailed installation guide with troubleshooting

### Changed

- **Max parallel agents:** 5 → 8
- **Domain coverage:** 4 domains → 6 domains (added Languages, AI/ML)
- **Token budget per agent:** ~500 → ~400 tokens (optimized)
- **Approval gate:** Still mandatory (security requirement)
- **Synthesis:** Basic merge → Advanced 7-stage pipeline

### Improved

- **Domain detection** now uses weighted keywords and file patterns
- **Language detection** supports 15+ languages with framework-specific specialists
- **Security scanning** now follows OWASP Top 10 methodology
- **Conflict resolution** with automated rule-based system + user escalation
- **Report format** with cross-domain correlations and conflict resolution sections
- **Token efficiency** through structured output and compression rules

---

## [2.0.0] - 2026-02-03 - Previous Version (Swarm Mode)

### Features (for comparison)

- 4 core Claude Code agents (Explore, Plan, Bash, general-purpose)
- 6 virtual specialists (via prompts)
- 4 domains (Development, Security, Infrastructure, Core)
- PARALLEL orchestration mode only
- Max 5 parallel agents
- Basic synthesis (merge + deduplicate + rank)
- Manual security agent selection
- Keyword-based domain detection
- 4 swarm patterns

---

## Version Comparison

| Feature | v2.0 (Swarm Mode) | v3.0 (Swarm Turbo) |
|---------|-------------------|-------------------|
| **Agents** | 4 core + 6 virtual | 36+ specialized |
| **Max Parallel** | 5 | 8 |
| **Domains** | 4 | 6 |
| **Languages** | Generic | 15 specialists |
| **Orchestration** | Parallel | 5 modes |
| **Security** | Manual | Auto + veto power |
| **Routing** | Keywords | AI-powered |
| **Synthesis** | 3 stages | 7 stages |
| **Correlation** | None | Cross-domain |
| **Conflict Resolution** | Basic | 5-level hierarchy |

---

## Upgrade Guide (v2 → v3)

### Breaking Changes

None. v3.0 is fully backward compatible with v2.0 requests.

### New Requirements

- **24 plugins** must be installed for full functionality
- Partial functionality available with subset of plugins

### Migration

1. Install required plugins (see INSTALL.md)
2. Copy swarm-turbo skill to `.claude/skills/` or `.agent/skills/`
3. Use `/swarm-turbo` instead of `/swarm` or `/swarm-mode`
4. Review new orchestration modes and use appropriately

### Recommended Updates

- **Security audits:** Will now automatically include security agents
- **Multi-language projects:** Will detect and use language specialists
- **Infrastructure reviews:** Will leverage infrastructure agents
- **Complex audits:** Consider using HIERARCHICAL mode

---

## Roadmap

### Planned for v3.1

- **Agent learning:** Remember successful agent combinations
- **Custom patterns:** User-defined orchestration patterns
- **Performance metrics:** Track synthesis time and token usage
- **Plugin auto-install:** Automatic plugin installation when needed

### Planned for v4.0

- **Streaming synthesis:** Real-time results as agents complete
- **Agent voting:** Weighted voting for conflict resolution
- **Context sharing:** Direct agent-to-agent communication
- **Visual reports:** HTML/PDF report generation

---

## Links

- **Repository:** https://github.com/renanfita/swarm-turbo-skill
- **Issues:** https://github.com/renanfita/swarm-turbo-skill/issues
- **Previous Version:** https://github.com/renanfita/swarm-mode-skill
