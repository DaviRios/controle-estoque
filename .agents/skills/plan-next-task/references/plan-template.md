# Implementation plan contract

Produce the plan in the user's language. Use only sections that apply, but never omit files, verification, commands, or risks.

```markdown
# Plan - <card title>

## Activity
- Board / list / position:
- Card:
- Why this is next:

## Objective
- Intended outcome:
- In scope:
- Non-goals:

## Evidence and current state
| Requirement | Status | Tracker evidence | Repository evidence |
| --- | --- | --- | --- |

## Dependencies
| Dependency | Type | Status | Evidence | Required action |
| --- | --- | --- | --- | --- |

## Questions requiring confirmation
1. ...

## Execution order
1. Step, reason, precondition, and completion evidence.

## Files
| Exact path | Operation | Purpose | Step | Risk |
| --- | --- | --- | --- | --- |

## Tests and verification
| Seam or behavior | Test/check | Command | Expected evidence |
| --- | --- | --- | --- |

## Command permissions
| Command | Purpose | Current status | Approval needed |
| --- | --- | --- | --- |

## Risks and rollback
| Risk | Likelihood | Impact | Mitigation | Rollback |
| --- | --- | --- | --- | --- |

## Approval gate
- Remaining uncertainty:
- Ready to implement: Yes / No
- Explicit approval requested:
```

Command status must be one of `Permitted`, `Needs approval`, or `Unavailable`. List the exact invocation; do not claim a command is enabled merely because it is common for the inferred stack.

The file table must use exact repository-relative paths. If discovery cannot establish a path, leave the plan unapproved and ask for the missing decision.
