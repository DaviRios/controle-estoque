import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { aggregateTelemetry, parseTelemetry } from "./ai-usage-report.mjs";

describe("AI usage telemetry", () => {
  it("aggregates usage, outcomes, verification, and post-compaction retrieval by run", () => {
    const events = parseTelemetry(
      [
        JSON.stringify({
          schemaVersion: 1,
          runId: "run-1",
          recordedAt: "2026-11-18T12:00:00.000Z",
          model: { inputTokens: 1000, outputTokens: 200 },
          tools: [
            { name: "shell", calls: 2, outputTokens: 300 },
            { name: "tracker", calls: 1, outputTokens: 100 },
          ],
          retrieval: {
            returnedItems: 5,
            reusedItems: 2,
            repeatedAfterCompactionItems: 1,
          },
          outcome: { status: "completed" },
          verification: { failures: 0 },
          compactions: 1,
        }),
        JSON.stringify({
          schemaVersion: 1,
          runId: "run-2",
          recordedAt: "2026-11-18T13:00:00.000Z",
          model: { inputTokens: 500, outputTokens: 100 },
          tools: [{ name: "shell", calls: 1, outputTokens: 50 }],
          retrieval: {
            returnedItems: 3,
            reusedItems: 3,
            repeatedAfterCompactionItems: 0,
          },
          outcome: { status: "failed" },
          verification: { failures: 2 },
          compactions: 0,
        }),
      ].join("\n"),
    );

    assert.deepEqual(aggregateTelemetry(events), {
      runs: 2,
      modelInputTokens: 1500,
      modelOutputTokens: 300,
      modelTotalTokens: 1800,
      toolCalls: 4,
      toolOutputTokens: 450,
      returnedItems: 8,
      reusedItems: 5,
      reuseRate: 0.625,
      repeatedAfterCompactionItems: 1,
      compactions: 1,
      completedRuns: 1,
      completionRate: 0.5,
      verificationFailures: 2,
      tools: [
        { name: "shell", calls: 3, outputTokens: 350 },
        { name: "tracker", calls: 1, outputTokens: 100 },
      ],
    });
  });

  it("rejects malformed or negative telemetry instead of under-reporting usage", () => {
    assert.throws(() =>
      parseTelemetry(
        JSON.stringify({
          schemaVersion: 1,
          runId: "run-invalid",
          recordedAt: "2026-11-18T12:00:00.000Z",
          model: { inputTokens: -1, outputTokens: 0 },
          tools: [],
          retrieval: {
            returnedItems: 0,
            reusedItems: 0,
            repeatedAfterCompactionItems: 0,
          },
          outcome: { status: "completed" },
          verification: { failures: 0 },
          compactions: 0,
        }),
      ),
    /line 1.*model\.inputTokens/);
  });

  it("rejects duplicate run IDs instead of inflating the execution count", () => {
    const event = {
      schemaVersion: 1,
      runId: "run-duplicate",
      recordedAt: "2026-11-18T12:00:00.000Z",
      model: { inputTokens: 1, outputTokens: 1 },
      tools: [],
      retrieval: {
        returnedItems: 0,
        reusedItems: 0,
        repeatedAfterCompactionItems: 0,
      },
      outcome: { status: "completed" },
      verification: { failures: 0 },
      compactions: 0,
    };

    assert.throws(() =>
      parseTelemetry([JSON.stringify(event), JSON.stringify(event)].join("\n")),
    /line 2.*duplicate runId.*line 1/);
  });
});
