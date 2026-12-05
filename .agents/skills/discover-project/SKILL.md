---
name: discover-project
description: Map an existing repository and its decision sources before planning or changing an unfamiliar area. Use for orientation, impact analysis, or when architecture, commands, ownership, or test seams are unclear.
---

# Discover project

Produce an evidence-backed project map without changing application behavior.

## Read first

1. Read every applicable `AGENTS.md` from the repository root to the target directory.
2. Consult the relevant route in vault/INDEX.md when present. Read `docs/agents/project-context.md`, `workflow.md`, `issue-tracker.md`, `domain.md`, and `execution-guardrails.md` when present.
3. Inspect manifests, entry points, configuration, tests, recent changes, and existing specs relevant to the question.

If the repository is empty or foundation-only, report that directly. Do not invent a likely stack or product shape.

## Map only what matters

Trace the smallest useful surface for the request:

- confirmed purpose and current state;
- entry points and modules that own the behavior;
- data and control flow across public seams;
- nearby tests and runnable verification commands;
- external dependencies and operational boundaries;
- contradictions, risks, and unknowns that block a sound decision.

Use the `codebase_explorer` subagent only when independent areas can be explored in parallel and the extra context isolation is worthwhile. Keep the task read-only and do not let a subagent re-delegate.

## Report

Return:

1. **Current state** - facts with file or command evidence.
2. **Relevant map** - paths, symbols, seams, and relationships.
3. **Verification surface** - commands and tests that actually exist.
4. **Unknowns** - only questions whose answers would change the next step.
5. **Recommended route** - `$shape-change`, `$implement-slice`, `$diagnose-bug`, or `$review-change`.

Remain read-only unless the user explicitly asks to refresh project documentation. In that case, update only the applicable context document and include no speculative claims.
