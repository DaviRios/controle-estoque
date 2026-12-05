# Roadmap run-state templates

Use compact facts only. Do not store secrets, personal data, raw logs, conversation transcripts, or chain-of-thought.

## Controller ledger

```markdown
# Project roadmap run state

- Protocol: `<approved project protocol>`
- Run status: active | complete | paused
- Current ticket: <ticket-id or none>
- Queue evidence: <Tracker read time and first Ready identity>
- Completed commits: <ticket-id, hash, card URL>
- Blocked tickets: <ticket-id, concise blocker, owner question>
- Not started: <known ordered identities or unknown until refresh>
- Non-blocking decisions: <ticket and concise choice>
- Controller counters: <tickets, tool calls, retries, workers>
- Next safe action: <one action>
- Terminal condition: <condition>
```

## Ticket checkpoint

```markdown
# <ticket-id> ticket run state

- Card: <title and URL>
- Status: not-started | planning | in-progress | blocked | failed-verification | complete-uncommitted | committed-pending-review | review-pending-evidence | committed
- Objective: <observable outcome>
- Approved scope: <bounded behavior>
- Non-goals: <explicit exclusions>
- Source files: <AGENTS/spec/ticket paths>
- Acceptance criteria: <observable criteria>
- Test seams: <public seams>
- Exact paths: <expected and actual paths>
- Settled decisions: <facts with source>
- Blocking decisions: <question and why it blocks>
- Non-blocking decisions: <choice and reason>
- Commands and evidence: <command, pass/fail, concise result>
- Review evidence: <standards and intent verdicts>
- Dead-code evidence: <check or gap>
- Retry and tool counters: <counts>
- Commit: <hash or none>
- Tracker state: <Ready/In Progress/Review, evidence-comment presence, and last confirmed action>
- Next safe action: <one action>
- Terminal condition: <condition>
```
