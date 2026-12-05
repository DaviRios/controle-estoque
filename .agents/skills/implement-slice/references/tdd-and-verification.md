# TDD at agreed seams

## Test surface

A seam is the public boundary where a caller observes behavior without depending on internals. Good seams include a request/response contract, a public function with domain meaning, a command with deterministic output, or a user flow with stable observable effects.

Before adding a test, name the seam and confirm that it was agreed in the plan, spec, or current conversation.

## Red and green slices

1. Add one focused test for one observable behavior.
2. Run it and confirm it fails for the expected reason.
3. Add only enough implementation to pass that behavior.
4. Run the focused test and relevant fast checks.
5. Continue with the next behavior.

Keep cleanup green and directly related to the slice. Do not bundle speculative refactors.

## Tests worth keeping

- Expected values come from the specification, a worked example, a known literal, or another independent source of truth.
- Prefer state and outputs over internal call counts.
- Mock true external boundaries or expensive nondeterminism, not internal collaborators merely because they are easy to mock.
- A behavior-preserving internal refactor should not require rewriting the test.
- Cover the critical path and meaningful failure behavior; do not chase exhaustive edge cases without risk evidence.

Do not force test-first work onto configuration, generated files, straight wiring, type-only changes, or delegation with no independent behavior to assert. Verify those changes with the narrowest real build, type, lint, or integration check instead.

## Verification evidence

Run checks in increasing scope:

1. the new or changed test;
2. nearby test file or package;
3. formatter, lint, and type checks that apply;
4. the repository's full required suite once at the end.

Report the exact commands and their observed outcomes. A check that was not run is an explicit gap, not an implied pass.
