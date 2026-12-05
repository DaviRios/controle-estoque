---
name: run-roadmap
description: Execute an approved ordered queue one item at a time with bounded work, checkpoints, verification, and reconciliation. Invoke only when the user explicitly requests a roadmap run.
---

# Run an ordered roadmap

Read the project context, command policy, issue tracker and execution guardrails. Load only the approved execution protocol and the current item's evidence. Establish the queue, selection rule, allowed mutations, completion evidence and execution limits. Ask for the missing decision if any of those controls materially changes the run.

1. Use [the checkpoint templates](references/run-state-template.md) for the run and current item. Record facts and evidence pointers. On resume, reconcile local status, any commits and tracker state before choosing the next action.
2. Select the first applicable item in the approved order and verify the prerequisites. Resolve planning with plan-next-task. Stop at a controlling blocker or materially changed acceptance criteria.
3. Implement a single bounded slice with implement-slice. When delegation is authorized, give the worker a fresh bounded context from the checkpoint and the smallest relevant brief. Keep responsibility for verification and integration with the controller.
4. Run the project's approved checks and review intent and repository standards separately with review-change. Record observed results and identify unavailable checks. Resolve actionable findings or checkpoint the blocker under the agreed limits.
5. Make commits or tracker changes only within explicit authorization. Reconcile any partial success before retrying and confirm the resulting state with a read-back.
6. Update the run ledger after each item. Continue until the approved queue or stopping condition is reached. Report completed items, blockers, verification and the next safe action if the run is incomplete.

Use the project protocol to define lifecycle transitions and recovery rules. Keep each summary bounded to the evidence needed for the next decision.
