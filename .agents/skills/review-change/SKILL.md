---
name: review-change
description: Review an existing diff against repository standards, intended behavior, and agreed test seams. Use when a branch, commit range, pull request, or working-tree change exists and has a resolvable comparison point.
---

# Review change

Review two independent questions: **Was it built right?** and **Is it the right thing?** Do not blend them into one score.

## Preflight

1. Resolve the fixed comparison point and confirm the diff is non-empty. When the user explicitly asks to review uncommitted work, use `HEAD` as the comparison point; otherwise do not guess a missing ref.
2. Read applicable `AGENTS.md`, `docs/agents/execution-guardrails.md`, documented standards, manifests, nearby tests, and the changed code.
3. Locate intent in this order: an explicitly supplied spec or ticket, issue references in commits, a matching file under `docs/specs/` or `.scratch/`, then the current conversation.
4. Read [references/review-rubric.md](references/review-rubric.md).

## Independent axes

Delegate the axes to separate read-only agents when subagents are available, without exceeding the two-subagent task cap:

- `standards_reviewer`: repository conventions, correctness, security, data integrity, maintainability, and test quality.
- `spec_reviewer`: acceptance criteria, missing behavior, wrong behavior, scope creep, non-goals, and unapproved test seams.

Neither reviewer should see or be primed with the other's conclusions. If the code path is too unfamiliar, the primary agent produces the neutral evidence map; do not add a third subagent beyond the two review axes.

If there is no reliable specification, skip the spec verdict and state `Not graded - no intent source found`. Never invent requirements to complete the axis.

## Consolidate

- Verify each candidate finding against the current diff before reporting it.
- Deduplicate overlapping findings without erasing which axis found them.
- Lead with actionable findings ordered by severity, each with a tight file/line reference and impact.
- End with a separate verdict and worst issue for Standards and Spec, followed by verification gaps.
- Do not modify code during a review-only request.
