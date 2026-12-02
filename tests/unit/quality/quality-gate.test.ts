import { describe, expect, it } from "vitest";
import { evaluateReport } from "../../../tooling/scripts/quality-gate.mjs";
import { validateWorkspace } from "../../../tooling/scripts/check-workspaces.mjs";
import { localLinks, isMaintainedDocument } from "../../../tooling/scripts/check-docs.mjs";

const passing = {
  success: true,
  numTotalTests: 2,
  numPassedTests: 2,
  numFailedTests: 0,
  numPendingTests: 0,
  numTodoTests: 0,
};

describe("required evidence", () => {
  it("accepts executed passing Vitest and browser cases", () => {
    expect(evaluateReport("vitest", passing)).toContain("2 passed");
    expect(evaluateReport("playwright", { stats: { expected: 1, unexpected: 0, flaky: 0, skipped: 0 } })).toContain(
      "1 browser",
    );
  });
  it.each([
    { ...passing, numTotalTests: 0, numPassedTests: 0 },
    { ...passing, numPassedTests: 1, numPendingTests: 1 },
    { ...passing, numPassedTests: 1, numTodoTests: 1 },
    { ...passing, success: false, numPassedTests: 1, numFailedTests: 1 },
    { ...passing, numFailedTestSuites: 1 },
    {},
  ])("rejects incomplete Vitest evidence even if a process exits successfully", (report) => {
    expect(() => evaluateReport("vitest", report)).toThrow();
  });
  it.each([
    { expected: 0, unexpected: 0, flaky: 0, skipped: 0 },
    { expected: 1, unexpected: 0, flaky: 0, skipped: 1 },
    { expected: 1, unexpected: 1, flaky: 0, skipped: 0 },
    { expected: 1, unexpected: 0, flaky: 1, skipped: 0 },
    {},
  ])("rejects empty, skipped, failed, flaky, or malformed browser evidence", (stats) => {
    expect(() => evaluateReport("playwright", { stats })).toThrow();
  });
  it("rejects a browser setup error even when an individual case passed", () => {
    expect(() =>
      evaluateReport("playwright", {
        stats: { expected: 1, unexpected: 0, flaky: 0, skipped: 0 },
        errors: [{ message: "setup failed" }],
      }),
    ).toThrow();
  });
});

describe("workspace coverage and documentation references", () => {
  it("rejects missing package checks and permissive zero-test scripts", () => {
    expect(() => validateWorkspace("api", { scripts: { lint: "eslint" } })).toThrow(/typecheck/);
    expect(() =>
      validateWorkspace("worker", { scripts: { lint: "eslint", typecheck: "tsc", test: "vitest --passWithNoTests" } }),
    ).toThrow(/empty/);
    expect(() => validateWorkspace("api", { scripts: { lint: "eslint", typecheck: "tsc" } })).not.toThrow();
  });
  it("checks real local references while ignoring remote URLs, anchors, and code examples", () => {
    expect(
      localLinks(
        "[guide](docs/guide.md#setup) [remote](https://example.test) [anchor](#a)\n```md\n[example](missing.md)\n```\n[space](<some%20file.md>)",
      ),
    ).toEqual(["docs/guide.md", "some file.md"]);
  });
  it("preserves historical transcripts without exempting active guidance", () => {
    expect(isMaintainedDocument("claude-sessions/actual-transcript.md")).toBe(false);
    expect(isMaintainedDocument("codex-sessions/actual-transcript.md")).toBe(false);
    expect(isMaintainedDocument("context/notion-tasks/README.md")).toBe(true);
    expect(isMaintainedDocument("AGENTS.md")).toBe(true);
  });
});
