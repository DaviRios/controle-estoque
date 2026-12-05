# Specification and vertical slices

Use a durable specification when the decisions must survive a context reset or the build spans multiple sessions.

## Specification

A spec records decisions already made. Every statement must be grounded in the conversation, repository, glossary, ADR, or cited research.

Include only applicable sections:

```markdown
# Change title

## Outcome
User-visible or operational result.

## Context
Why the change is needed and evidence for the current state.

## In scope
- ...

## Non-goals
- ...

## Decisions
- Choice and reason.

## Domain language
- Canonical terms introduced or clarified.

## Behavior and acceptance scenarios
- Given / when / then examples with independently known expected results.

## Test seams
- Public seam and why it is the highest useful observable boundary.

## Data, security, and failure behavior
- Only established constraints; mark unresolved items.

## Vertical slices
- Ordered slices and blocking edges.

## Open questions
- Only unresolved decisions that block or materially change implementation.
```

## Slice rules

- Each ticket must demonstrate a narrow end-to-end behavior and own every layer required for that behavior.
- The first ticket should be a tracer bullet that proves the route with the smallest useful outcome.
- Size one ticket for a fresh agent context. Include its parent spec, acceptance criteria, test seam, blockers, non-goals, and verification expectations.
- Prefer existing seams. Do not create interfaces solely to make internal functions mockable.
- Look for prefactoring that makes the first slice easy without becoming speculative cleanup.
- For a wide mechanical change that cannot stay green as a vertical slice, use **expand -> migrate in bounded batches -> contract**.

Present the numbered slice proposal and dependency edges before writing ticket files. Do not publish to an external tracker without explicit authorization.
