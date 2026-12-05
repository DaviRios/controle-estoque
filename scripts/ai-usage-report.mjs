import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

function requireNonNegativeInteger(value, path, lineNumber) {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new Error(`line ${lineNumber}: ${path} must be a non-negative safe integer`);
  }
}

function validateEvent(value, lineNumber) {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new Error(`line ${lineNumber}: event must be an object`);
  }
  if (value.schemaVersion !== 1) {
    throw new Error(`line ${lineNumber}: schemaVersion must be 1`);
  }
  if (typeof value.runId !== "string" || value.runId.trim() === "") {
    throw new Error(`line ${lineNumber}: runId must be a non-empty string`);
  }
  if (
    typeof value.recordedAt !== "string" ||
    Number.isNaN(Date.parse(value.recordedAt))
  ) {
    throw new Error(`line ${lineNumber}: recordedAt must be an ISO timestamp`);
  }
  if (typeof value.model !== "object" || value.model === null) {
    throw new Error(`line ${lineNumber}: model must be an object`);
  }
  requireNonNegativeInteger(value.model.inputTokens, "model.inputTokens", lineNumber);
  requireNonNegativeInteger(value.model.outputTokens, "model.outputTokens", lineNumber);
  if (!Array.isArray(value.tools)) {
    throw new Error(`line ${lineNumber}: tools must be an array`);
  }
  for (const [index, tool] of value.tools.entries()) {
    const path = `tools[${index}]`;
    if (typeof tool !== "object" || tool === null) {
      throw new Error(`line ${lineNumber}: ${path} must be an object`);
    }
    if (typeof tool.name !== "string" || tool.name.trim() === "") {
      throw new Error(`line ${lineNumber}: ${path}.name must be a non-empty string`);
    }
    requireNonNegativeInteger(tool.calls, `${path}.calls`, lineNumber);
    requireNonNegativeInteger(tool.outputTokens, `${path}.outputTokens`, lineNumber);
  }
  if (typeof value.retrieval !== "object" || value.retrieval === null) {
    throw new Error(`line ${lineNumber}: retrieval must be an object`);
  }
  requireNonNegativeInteger(
    value.retrieval.returnedItems,
    "retrieval.returnedItems",
    lineNumber,
  );
  requireNonNegativeInteger(
    value.retrieval.reusedItems,
    "retrieval.reusedItems",
    lineNumber,
  );
  if (value.retrieval.reusedItems > value.retrieval.returnedItems) {
    throw new Error(
      `line ${lineNumber}: retrieval.reusedItems cannot exceed retrieval.returnedItems`,
    );
  }
  requireNonNegativeInteger(
    value.retrieval.repeatedAfterCompactionItems,
    "retrieval.repeatedAfterCompactionItems",
    lineNumber,
  );
  if (value.retrieval.repeatedAfterCompactionItems > value.retrieval.returnedItems) {
    throw new Error(
      `line ${lineNumber}: retrieval.repeatedAfterCompactionItems cannot exceed retrieval.returnedItems`,
    );
  }
  if (
    typeof value.outcome !== "object" ||
    value.outcome === null ||
    !["completed", "blocked", "failed"].includes(value.outcome.status)
  ) {
    throw new Error(
      `line ${lineNumber}: outcome.status must be completed, blocked, or failed`,
    );
  }
  if (typeof value.verification !== "object" || value.verification === null) {
    throw new Error(`line ${lineNumber}: verification must be an object`);
  }
  requireNonNegativeInteger(
    value.verification.failures,
    "verification.failures",
    lineNumber,
  );
  requireNonNegativeInteger(value.compactions, "compactions", lineNumber);
  return value;
}

export function parseTelemetry(input) {
  const events = [];
  const runIds = new Map();
  for (const [index, line] of input.split(/\r?\n/u).entries()) {
    if (line.trim() === "") continue;
    let value;
    try {
      value = JSON.parse(line);
    } catch (error) {
      throw new Error(`line ${index + 1}: invalid JSON`, { cause: error });
    }
    const event = validateEvent(value, index + 1);
    const previousLine = runIds.get(event.runId);
    if (previousLine !== undefined) {
      throw new Error(
        `line ${index + 1}: duplicate runId ${JSON.stringify(event.runId)}; first seen on line ${previousLine}`,
      );
    }
    runIds.set(event.runId, index + 1);
    events.push(event);
  }
  return events;
}

export function aggregateTelemetry(events) {
  const summary = {
    runs: events.length,
    modelInputTokens: 0,
    modelOutputTokens: 0,
    modelTotalTokens: 0,
    toolCalls: 0,
    toolOutputTokens: 0,
    returnedItems: 0,
    reusedItems: 0,
    reuseRate: 0,
    repeatedAfterCompactionItems: 0,
    compactions: 0,
    completedRuns: 0,
    completionRate: 0,
    verificationFailures: 0,
    tools: [],
  };
  const tools = new Map();

  for (const event of events) {
    summary.modelInputTokens += event.model.inputTokens;
    summary.modelOutputTokens += event.model.outputTokens;
    summary.returnedItems += event.retrieval.returnedItems;
    summary.reusedItems += event.retrieval.reusedItems;
    summary.repeatedAfterCompactionItems +=
      event.retrieval.repeatedAfterCompactionItems;
    summary.compactions += event.compactions;
    if (event.outcome.status === "completed") summary.completedRuns += 1;
    summary.verificationFailures += event.verification.failures;
    for (const tool of event.tools) {
      summary.toolCalls += tool.calls;
      summary.toolOutputTokens += tool.outputTokens;
      const current = tools.get(tool.name) ?? { name: tool.name, calls: 0, outputTokens: 0 };
      current.calls += tool.calls;
      current.outputTokens += tool.outputTokens;
      tools.set(tool.name, current);
    }
  }

  summary.modelTotalTokens = summary.modelInputTokens + summary.modelOutputTokens;
  summary.reuseRate =
    summary.returnedItems === 0 ? 0 : summary.reusedItems / summary.returnedItems;
  summary.completionRate = summary.runs === 0 ? 0 : summary.completedRuns / summary.runs;
  summary.tools = [...tools.values()].sort((left, right) =>
    left.name.localeCompare(right.name),
  );
  return summary;
}

export function formatTelemetry(summary) {
  const lines = [
    `runs: ${summary.runs}`,
    `model tokens: ${summary.modelTotalTokens} (${summary.modelInputTokens} input, ${summary.modelOutputTokens} output)`,
    `tool output tokens: ${summary.toolOutputTokens} across ${summary.toolCalls} calls`,
    `retrieval reuse: ${summary.reusedItems}/${summary.returnedItems} (${(summary.reuseRate * 100).toFixed(1)}%)`,
    `repeated retrieval after compaction: ${summary.repeatedAfterCompactionItems}`,
    `compactions: ${summary.compactions}`,
    `completion: ${summary.completedRuns}/${summary.runs} (${(summary.completionRate * 100).toFixed(1)}%)`,
    `verification failures: ${summary.verificationFailures}`,
  ];
  for (const tool of summary.tools) {
    lines.push(`tool ${tool.name}: ${tool.outputTokens} output tokens across ${tool.calls} calls`);
  }
  return lines.join("\n");
}

async function main() {
  const json = process.argv.includes("--json");
  const positional = process.argv.slice(2).filter((argument) => argument !== "--json");
  const telemetryPath = resolve(positional[0] ?? ".scratch/ai-usage/events.jsonl");
  const events = parseTelemetry(await readFile(telemetryPath, "utf8"));
  const summary = aggregateTelemetry(events);
  process.stdout.write(`${json ? JSON.stringify(summary, null, 2) : formatTelemetry(summary)}\n`);
}

const entryPath = process.argv[1] ? resolve(process.argv[1]) : undefined;
if (entryPath === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
    process.exitCode = 1;
  });
}
