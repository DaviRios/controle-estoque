---
name: plan-next-task
description: Plan the next item in the project's ordered backlog, check its current implementation and dependencies, and produce an approval-ready implementation plan.
---

# Plan the next task

Stay in read-only planning mode. Read applicable AGENTS.md and the project context, command policy, issue tracker and execution guardrails. Consult [the tracker workflow](references/tracker-workflow.md) for item selection and [the plan template](references/plan-template.md) for the result.

1. Read the configured tracker and identify the next eligible item from its published order. Report the actual order and source. If no tracker or order is defined, ask for the missing decision when it affects selection.
2. Extract observable acceptance criteria and inspect only the selected item's prerequisites. Record each requirement as Done, Partial, Not found, or Unknown with repository evidence and tracker evidence where available.
3. Verify scope against code, configuration and tests. Use a bounded task planner subagent only when authorized and useful. Keep implementation and external writes out of planning.
4. List exact files, execution order, public test seams, verification commands, command availability, risks and rollback. Identify unresolved decisions that affect the result.
5. Return the plan in the user's language, state whether the item is ready to implement and identify any approval still required. Stop on a blocked item that controls the order.
