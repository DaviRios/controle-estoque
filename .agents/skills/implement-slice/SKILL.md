---
name: implement-slice
description: Implement one approved vertical slice when scope, acceptance criteria, and test seams are already decided. Use for code work from a spec, ticket, or agreed small plan; do not use to discover requirements.
---

# Implement slice

Turn one decided slice into a verified change. Do not reopen settled product decisions unless repository evidence proves a contradiction.

## Preconditions

Read applicable `AGENTS.md`, `docs/agents/`, including `execution-guardrails.md`, the source spec or ticket, relevant code, and nearby tests. Confirm:

- one bounded slice is named;
- acceptance criteria and non-goals are explicit;
- public test seams are agreed;
- the working tree and existing user changes are understood;
- applicable verification commands can be derived from committed manifests.

If requirements or seams are missing, stop implementation and route the gap to `$shape-change`. If the task is a defect with no reproduction, use `$diagnose-bug`.

Read [references/tdd-and-verification.md](references/tdd-and-verification.md) when the slice adds or changes observable behavior.

## Implement

1. State the slice, source, seam, and planned verification in a concise preflight.
2. State the finite retry, tool-call, and delegation envelope; checkpoint before exceeding the threshold defined in the execution guardrails.
3. Establish a failing test at the agreed seam when the behavior has an independent expected result.
4. Implement the smallest vertical path that makes that behavior pass.
5. Repeat one behavior at a time; do not write all tests or all layers in separate batches.
6. Keep unrelated refactors, dependency additions, and opportunistic cleanup out of scope.
7. Run targeted checks while iterating, then the repository's full required stack once at the end.
8. Check the changed scope for dead code: unused exports and dependencies, unreachable branches, superseded flags or compatibility paths, orphaned tests, and call sites made obsolete by the slice. Prefer the repository's committed compiler, linter, or dead-code analyzer when one exists, followed by targeted reference search.
9. Remove code only when references, runtime seams, and tests provide evidence that it is dead. Preserve dynamically loaded, reflected, generated, public, or otherwise uncertain code and report it as a verification gap instead of guessing.
10. For substantive work, use `$review-change` against a resolved fixed point and address in-scope findings.

Use a worker subagent only when the user explicitly delegates implementation or ownership is safely partitioned by files. The primary agent remains responsible for integration and verification.

## Handoff

Report changed files, implemented behavior, observed command results, dead-code evidence or gaps, residual risks, and anything not run. Do not commit, push, deploy, or mutate external systems unless separately requested.
