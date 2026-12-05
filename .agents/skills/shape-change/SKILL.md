---
name: shape-change
description: Turn an undecided product or engineering change into agreed behavior, domain language, test seams, and vertical slices. Use when requirements or sequencing still need decisions; skip it for an already-decided small change.
---

# Shape change

Shape the work without implementing application code.

## Establish the source material

Read applicable `AGENTS.md`, the files under `docs/agents/`, including `execution-guardrails.md`, relevant code and tests, and any existing spec or ticket. Treat the conversation as a source of explicit decisions, not permission to fill gaps with plausible requirements.

Choose only the references needed for this task:

- Read [references/domain-modeling.md](references/domain-modeling.md) when terms, entities, rules, or boundaries are ambiguous or changing.
- Read [references/spec-and-slices.md](references/spec-and-slices.md) when the result must survive another session or be divided into implementation tickets.

## Decide before documenting

- Surface choices that materially affect user behavior, data, security, architecture, or scope.
- Ask one focused question at a time only when repository evidence cannot answer it and the answer changes the result.
- For external facts, delegate a bounded read-only question to `docs_researcher` when useful. The primary agent still owns the decision.
- Name the intended public test seams before writing a specification. Prefer an existing high-level seam; add a seam only when real variation or independent observation justifies it.
- Distinguish reversible implementation details from hard-to-reverse decisions.

## Persist the result

For small work that fits the current context, summarize the agreed plan in the conversation and hand off to `$implement-slice`.

For multi-session work, write one approved specification at the location defined in `docs/agents/issue-tracker.md`. If it needs multiple tickets, propose the vertical slice breakdown and blocking edges for review before creating the ticket files.

Never start implementation from this skill. End with the artifact path or agreed plan, remaining unknowns, agreed test seams, and the next executable slice.
