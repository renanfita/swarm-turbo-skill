# Synthesis

Turning N agent outputs into one report. Single owner of merging, conflict resolution, ranking and report format.

Synthesis is where a swarm earns its cost. Eight agents plus a concatenation is worse than one agent - more tokens, more contradictions, no more insight.

---

## 1. The seven stages

```
1 COLLECT     gather every result, note who did not return
2 NORMALIZE   one shape for every finding
3 DEDUPLICATE identical and near-identical findings merge, agreement is recorded
4 RESOLVE     contradictions are resolved or escalated, never averaged
5 PRIORITIZE  computed rank, not felt rank
6 CORRELATE   link findings that share a cause or compound each other
7 PRESENT     one report, ranked, cited, with its gaps stated
```

Do them in order. Prioritizing before deduplicating ranks the same finding three times.

---

## 2. Normalize

Every finding becomes:

| Field | Rule |
|---|---|
| `file`, `line` | Required. **No citation, no finding.** |
| `summary` | One sentence stating the defect. |
| `failure_scenario` | Concrete inputs or state, then the wrong output or crash. If it cannot be written, the finding is unproven - it goes in the "worth a look" list at the end, not in the ranked sections. |
| `severity` | P0 / P1 / P2 / P3, section 5. |
| `confidence` | `CONFIRMED` \| `PLAUSIBLE` \| `UNVERIFIED`, section 4. |
| `category` | kebab-case: `correctness`, `security`, `performance`, `test-coverage`, `maintainability`, `architecture`. |
| `sources` | Which agents reported it. |
| `fix` | The smallest change that resolves it. |

Findings from different agents about the same line are different findings until stage 3 proves otherwise.

---

## 3. Deduplicate

Two findings are the same when they share a file, are within 5 lines of each other, and describe the same defect class. Merge into the more specific one and record every reporting agent in `sources`.

Agreement is signal: independent agents converging on a line raises confidence one level. It does **not** raise severity - three agents agreeing about a typo still leaves a typo.

Similar-but-not-identical findings across different files usually mean a shared root cause. Do not merge them; link them in stage 6.

---

## 4. Resolve conflicts

Two agents disagree about a fact, or recommend incompatible changes.

| Rule | Applies when | Resolution |
|---|---|---|
| **1. Evidence wins** | One side cites `file:line`, the other reasons abstractly | The cited side wins. Say so. |
| **2. Security floor** | A recommendation would weaken a control | The security constraint holds. Record the trade-off and propose a secure alternative rather than dropping the other agent's goal. |
| **3. Specialist over generalist** | The disagreement is inside one domain | The domain specialist wins, unless rule 1 says otherwise. |
| **4. Tiebreak agent** | Both sides cite evidence and both are plausible | Spawn one verifier with **both** positions and the files. Its verdict is final for the report. |
| **5. Escalate** | The conflict is a product or policy decision, not a technical fact | `AskUserQuestion`. Present both positions with their evidence. Never decide for the user. |

Never average. "Maybe use 50 requests/minute" from a 10 and a 100 recommendation is a number no agent endorsed.

Every resolved conflict appears in the report. A conflict you hide is a decision you made on the user's behalf without telling them.

### Confidence after verification

| Verdict | Meaning |
|---|---|
| `CONFIRMED` | An independent agent reproduced it, or a refutation attempt failed against cited evidence. |
| `PLAUSIBLE` | Consistent with the code, not reproduced. |
| `UNVERIFIED` | The check could not run - unreachable source, rate limit, missing environment, dead verifier. **Not the same as refuted, and never reported as one.** |
| `REFUTED` | A refutation succeeded, or the citation did not hold up. Dropped from the report, but counted in it. |

This vocabulary is used identically in `SKILL.md`, in the verifier agent, and in the workflow scripts. Do not introduce a fifth word.

Findings with no constructible failure scenario do not appear in the ranked sections. If they are worth mentioning, they go in a clearly labelled "worth a look" list at the end.

---

## 5. Prioritize

```
priority_score = severity_weight x confidence_weight x blast_radius
ties broken by:  lower fix_cost first
```

| Component | Values |
|---|---|
| `severity_weight` | P0 = 8, P1 = 4, P2 = 2, P3 = 1 |
| `confidence_weight` | `CONFIRMED` = 1.0, `PLAUSIBLE` = 0.6, `UNVERIFIED` = 0.3 |
| `blast_radius` | 3 = affects all users or all requests; 2 = a subsystem or a user segment; 1 = a single path or an edge case |
| `fix_cost` | 1 = one-line; 2 = one file; 3 = cross-cutting or a migration |

Severity definitions - the same rubric everywhere in this skill:

| Level | Definition |
|---|---|
| **P0** | Exploitable now, or data loss, or production is down. Ship a fix today. |
| **P1** | Exploitable under conditions the system permits, or a correctness bug users will hit. This sprint. |
| **P2** | Real defect with limited reach, or a control that is missing but not currently reachable. Backlog with a date. |
| **P3** | Maintainability, style, non-load-bearing duplication. Opportunistic. |

Severity describes impact, not effort. A one-character fix to an auth check is P0.

---

## 6. Correlate

After ranking, look across domains. This is the part a single agent cannot do, and the main reason a swarm was worth running.

| Correlation | Signature |
|---|---|
| **Shared root cause** | Several findings trace to one missing abstraction or one absent validation layer. Report the cause once, list the symptoms under it. |
| **Compounding risk** | Two individually-P2 findings that combine into a P0 - a missing rate limit plus an unauthenticated endpoint. **Escalate the pair, and say why.** |
| **Systemic pattern** | The same defect class in 5+ places. Report it as one pattern with a file list, not five findings. |
| **Contradictory intent** | A control implemented in one layer and undone in another. Almost always more important than either finding alone. |

Compounding risk is the highest-value output of this stage. Say the combined severity explicitly - readers who see two P2s will not do the multiplication themselves.

---

## 7. Report format

Markdown. Tables for anything repetitive, prose only where reasoning is needed. No emoji.

````markdown
## Swarm report - <scope>

Engine: <FAN | WAVE | SCRIPT> - Agents: <n> - Verified: <k> of <n> findings
Findings: <total> (P0 <a>, P1 <b>, P2 <c>, P3 <d>)

### P0 - immediate

1. **[<category>] <path>:<line>**
   - Issue: <one sentence>
   - Failure: <inputs or state -> wrong output>
   - Impact: <blast radius in plain terms>
   - Fix: <smallest change that resolves it>
   - Verdict: CONFIRMED - reported by <agents>

### P1

| Location | Issue | Category | Verdict | Fix |
|---|---|---|---|---|
| `path:line` | ... | security | CONFIRMED | ... |

### P2

| Location | Issue | Category | Verdict |
|---|---|---|---|

### P3

<count, grouped by category, with a file list - no per-item rows>

### Correlations

| Findings | Relationship | Combined severity |
|---|---|---|
| #3 + #7 | Missing rate limit on an unauthenticated route | **P0** (both P2 alone) |

### Conflicts resolved

| Conflict | Positions | Resolution | Rule |
|---|---|---|---|
| Session storage | localStorage vs httpOnly cookie | httpOnly cookie | 2 - security floor |

### Open questions

Decisions that need you, not a further agent.

### Coverage

Analyzed: <n> files across <m> directories.
Not analyzed: <what, and why>.
Did not return: <agent> - <what that leaves uncovered>.

### Next actions

- [ ] P0-1 ...
- [ ] P1-1 ...
````

---

## 8. Compression

Report length should track finding count, not agent count. A 12-agent run with three real findings is a short report.

- Tables over prose for anything that repeats.
- `path:line`, never absolute paths.
- P0 gets the full structure; P1 gets a table row; P2 gets a compressed row; P3 gets a count and a list of files.
- One paragraph per correlation, maximum.
- Cap findings per severity in the main body (P1 <= 15, P2 <= 25) and put the remainder behind a `<details>` block with a count.
- Never paste an agent's raw output. If a raw dump seems necessary, the agent's return contract was wrong.

---

## 9. Delegated synthesis

When agent output is large enough that merging it would dominate your context, delegate:

```
Agent({
  description: "Synthesize swarm findings",
  subagent_type: "swarm-turbo-synthesizer",
  model: "opus",
  run_in_background: false,
  prompt: "<all agent findings>\n\nAgents that reported: <list>. Agents that did not: <list>.\n\n"
        + "Apply the full synthesis procedure you carry, all seven stages. Return the report only."
})
```

The synthesizer's own definition contains all seven stages, so tell it to apply the procedure it carries - never point a subagent at a relative file path, because it cannot resolve one. And tell it which agents were silent: stage 1 exists precisely to turn that into a stated coverage gap.

Inside a `Workflow`, this is a final `agent()` call after the barrier, with the same rule: the synthesizer needs the findings, not the transcripts.

---

## 10. What never reaches the report

- A finding without `file:line`.
- A refuted finding, silently dropped without a count. Say "4 findings did not survive verification."
- The value of a secret. Location and shape only: "AWS key in `config/prod.ts:12`, 40 chars, live format."
- An agent's process narration.
- A severity you did not compute.
- A conflict you resolved without saying so.
- A claim that something is secure. Absence of a finding is not evidence of absence.
