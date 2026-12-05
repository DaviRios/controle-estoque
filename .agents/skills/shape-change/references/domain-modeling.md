# Domain modeling

Use this reference only while domain language or rules are being decided.

## Canonical terms

- Challenge vague or overloaded words with a concrete scenario.
- Use one canonical term for one concept. Record rejected synonyms under `_Avoid_` when that prevents recurrence.
- Cross-check the proposed meaning against existing code, specs, glossary entries, and ADRs. Surface contradictions before editing any source.
- Add a term to `GLOSSARY.md` at the moment it is settled. Do not turn the glossary into a plan, data dictionary, or session summary.

Suggested entry:

```markdown
## Canonical term

One or two sentences defining what it is and the boundary that distinguishes it.

_Avoid_: ambiguous synonym, rejected synonym.
```

## Decisions and ADRs

Offer an ADR only when all three conditions hold:

1. The choice is hard to reverse.
2. A future maintainer would find it surprising without context.
3. Real alternatives were weighed.

An ADR should be brief:

```markdown
# NNNN - Decision title

## Context
The trade-off that required a decision.

## Decision
The chosen direction.

## Consequences
The main benefit, cost, and follow-up constraint.
```

Do not assume regulated-domain terminology from the project name. Ask the owner or research an authoritative source when jurisdiction or compliance changes the model.
