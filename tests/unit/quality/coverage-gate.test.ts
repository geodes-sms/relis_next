import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { coverageThresholds, evaluateCoverage, runtimeSources } from "../../../tooling/coverage-policy.mjs";

const metrics = ["statements", "branches", "functions", "lines"] as const;
function report() {
  return Object.fromEntries(
    ["total", "source.ts"].map((key) => [
      key,
      Object.fromEntries(metrics.map((metric) => [metric, { total: 100, covered: 90, skipped: 0, pct: 90 }])),
    ]),
  );
}

describe("required coverage floor", () => {
  it("accepts exactly the approved floor for every metric", () => {
    expect(Object.values(coverageThresholds).every((minimum) => minimum >= 90)).toBe(true);
    expect(evaluateCoverage(report(), ["source.ts"])).toContain("Coverage passed");
  });

  it.each(metrics)("fails when only %s falls below the floor", (metric) => {
    const summary = report();
    summary.total[metric].covered = 89;
    expect(() => evaluateCoverage(summary, ["source.ts"])).toThrow(`${metric} coverage`);
  });

  it("checks raw counts even when the reported percentage rounds up", () => {
    const summary = report();
    summary.total.lines = { total: 10001, covered: 9000, skipped: 0, pct: 90 };
    expect(() => evaluateCoverage(summary, ["source.ts"])).toThrow("below 90%");
  });

  it("rejects omitted newly added source files and missing reports", () => {
    expect(() => evaluateCoverage(report(), ["source.ts", "new.ts"])).toThrow("omitted runtime source: new.ts");
    expect(() => evaluateCoverage({}, ["source.ts"])).toThrow("omitted runtime source");
    expect(() => evaluateCoverage(report(), [])).toThrow("requires runtime source");
  });

  it.each([
    { total: 0, covered: 0, skipped: 0 },
    { total: 100, covered: 101, skipped: 0 },
    { total: 100, covered: -1, skipped: 0 },
    { total: 100, covered: 90, skipped: 1 },
    { total: 100, covered: Number.NaN, skipped: 0 },
  ])("rejects empty or invalid counts: %j", (counts) => {
    const summary = report();
    Object.assign(summary.total.lines, counts);
    expect(() => evaluateCoverage(summary, ["source.ts"])).toThrow();
  });

  it("discovers unimported runtime sources while excluding declarations and build output", async () => {
    const root = await mkdtemp(path.join(os.tmpdir(), "relis-coverage-discovery-"));
    try {
      const included = [
        "apps/web/src/unimported.tsx",
        "packages/new/src/nested/logic.mts",
        "packages/new/src/legacy.cjs",
      ];
      const excluded = [
        "apps/web/src/types.d.ts",
        "apps/web/src/types.d.mts",
        "packages/new/dist/output.js",
        "tests/fixture.ts",
      ];
      for (const file of [...included, ...excluded]) {
        await mkdir(path.dirname(path.join(root, file)), { recursive: true });
        await writeFile(path.join(root, file), "");
      }
      expect((await runtimeSources(root)).sort()).toEqual(included.map((file) => path.join(root, file)).sort());
    } finally {
      // mkdtemp returns the exclusively owned absolute fixture directory.
      await rm(root, { recursive: true, force: true });
    }
  });
});
