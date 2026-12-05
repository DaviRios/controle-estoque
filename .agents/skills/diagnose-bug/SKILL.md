---
name: diagnose-bug
description: Diagnose a specific bug, flake, or performance regression by establishing a fast red/green reproduction before forming root-cause theories. Use for broken, failing, intermittent, or slower-than-expected behavior; not for broad audits.
---

# Diagnose bug

Diagnosis is gated by evidence. Do not infer a root cause from code reading alone.

Read and apply `docs/agents/execution-guardrails.md`. Any stress, polling, or repeated reproduction loop must declare a finite iteration or time limit before it runs.

## Phase 1 - Build a tight loop

Read the bug report and applicable repository guidance. Define the exact symptom, expected behavior, last known good state when available, and environment.

Create one named command that can go red on this defect and green after a fix. Prefer, in order:

1. a failing test at the public seam;
2. a deterministic HTTP, CLI, or browser reproduction;
3. a replayed request, payload, or event capture;
4. a minimal harness or differential old-versus-new check;
5. a stress or repeated loop that raises an intermittent reproduction rate.

Run it once and capture the result. The loop must be fast enough to iterate, deterministic enough to trust, and sharp enough to assert the reported symptom.

If no red-capable loop can be built, stop. Report what was tried and request the missing environment, artifact, or permission. Do not continue to hypotheses.

## Phase 2 - Minimize

Reduce the reproduction until every remaining input, step, and dependency is necessary. Record the minimal trigger and current reproduction rate for flakes.

## Phase 3 - Rank hypotheses

List three to five falsifiable hypotheses. For each, state the evidence, the prediction that would be observed if true, and the cheapest test that distinguishes it. Show the ranking before testing.

## Phase 4 - Test and instrument

Test one hypothesis at a time. Add temporary instrumentation only where it separates competing explanations. Keep logs free of secrets and personal data. Remove temporary probes after the cause is established.

For performance regressions, measure a repeatable baseline before profiling or bisecting.

## Phase 5 - Conclude or fix

If the user asked only for diagnosis, stop with the root cause, evidence, and smallest safe fix direction.

If the user also asked for a fix, add a regression test at the agreed seam, make the smallest corrective change, run the tight loop, then run relevant broader verification. Do not weaken assertions or delete coverage to make the result green.

Report the reproduction command, minimal trigger, hypotheses tested, root cause confidence, change if any, verification, and residual risk.
