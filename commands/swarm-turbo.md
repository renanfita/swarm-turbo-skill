---
argument-hint: [what to analyze, and how deep]
description: Run a Swarm Turbo orchestration - route to verified specialists, fan out or script it, verify, report
---

# /swarm-turbo

Explicit entry point for the Swarm Turbo skill. The skill also triggers on its own when a request spans several domains or repeats across many files; use this command when you want it deliberately.

## Usage

```
/swarm-turbo <what to analyze, and how deep>
```

## What happens

1. **Discover.** The bundled script enumerates the subagents that actually exist in this session. Nothing is named from memory.
2. **Classify.** Units of work, domains, write-risk, verifiability.
3. **Choose an engine.** One agent, a fan-out in a single message, or a dynamic `Workflow` when the work exceeds what a conversation can coordinate.
4. **Propose.** You approve the roster and see the honest cost before anything spawns.
5. **Dispatch, collect, verify.** Every finding faces an independent agent trying to refute it.
6. **Synthesize.** Deduplicated, conflict-resolved, ranked, cited, with the coverage gaps stated.

## Examples

```
/swarm-turbo security audit of the authentication module
/swarm-turbo why is the checkout endpoint slow
/swarm-turbo review everything that changed on this branch
/swarm-turbo investigate the login timeout bug
/swarm-turbo comprehensive audit of the whole repo
/swarm-turbo quick look at the migration script
```

Scope beats adjectives. `/swarm-turbo security audit of server/api` produces a better swarm than `/swarm-turbo audit everything`, because the router scores directory evidence and the roster gets pointed at real paths.

"quick" and "brief" narrow the roster. "comprehensive", "full" and "audit" widen it and deepen verification to a 3-vote majority. Naming agents yourself overrides the router - it will only add the mandatory security reviewer, and it will say why.

## For repeated work, use a saved workflow instead

These run the same orchestration as a script, on far more items, and are rerunnable:

| Command | `args` |
|---|---|
| `/swarm-audit` | `{ scope, issue, votes?, maxFiles?, maxPerFile?, model? }` |
| `/swarm-review` | `{ scope?, dimensions?, model?, strict? }` |
| `/swarm-migrate` | `{ from, to, scope?, maxFiles?, dryRun?, verifyCmd? }` |

Pass real JSON values, not a JSON-encoded string.

## Notes

- A security reviewer is mandatory when the scope touches auth, user input, database queries, file paths, deserialization, secrets, payments, admin surfaces, migrations, CI config or key material. That is not negotiable, and narrowing it is documented in exactly one place.
- Nothing reaches the report unverified. `UNVERIFIED` means the check could not run, and is never reported as refuted.
- A swarm costs meaningfully more than one conversation. Price a large run on one directory first.
