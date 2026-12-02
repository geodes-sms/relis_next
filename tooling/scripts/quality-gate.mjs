import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const appRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

/** Run the same package-manager executable that launched this script, without a shell. */
export function pnpm(args, options = {}) {
  if (!process.env.npm_execpath) throw new Error("Run quality scripts through pnpm.");
  const result = spawnSync(process.execPath, [process.env.npm_execpath, ...args], {
    cwd: appRoot,
    stdio: "inherit",
    ...options,
  });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`pnpm ${args.join(" ")} failed (exit ${result.status ?? "signal"}).`);
}

/** Required reports must prove executed passing behavior, including no hidden skips. */
export function evaluateReport(kind, report) {
  if (kind === "vitest") {
    for (const key of ["numTotalTests", "numPassedTests", "numFailedTests", "numPendingTests", "numTodoTests"]) {
      if (!Number.isInteger(report[key]) || report[key] < 0)
        throw new Error(`Missing/invalid test report field: ${key}`);
    }
    if (
      !report.success ||
      report.numTotalTests === 0 ||
      report.numPassedTests !== report.numTotalTests ||
      report.numFailedTests ||
      report.numPendingTests ||
      report.numTodoTests ||
      report.numFailedTestSuites ||
      report.numRuntimeErrorTestSuites
    ) {
      throw new Error(
        `Required tests incomplete: total=${report.numTotalTests}, passed=${report.numPassedTests}, failed=${report.numFailedTests}, skipped=${report.numPendingTests}, todo=${report.numTodoTests}.`,
      );
    }
    return `${report.numPassedTests} passed, 0 failed/skipped/todo`;
  }
  if (kind !== "playwright") throw new Error(`Unknown report kind: ${kind}`);
  const stats = report.stats;
  for (const key of ["expected", "unexpected", "flaky", "skipped"]) {
    if (!Number.isInteger(stats?.[key]) || stats[key] < 0)
      throw new Error(`Missing/invalid browser report field: ${key}`);
  }
  if (stats.expected === 0 || stats.unexpected || stats.flaky || stats.skipped || report.errors?.length)
    throw new Error(`Required browser tests incomplete: ${JSON.stringify(stats)}`);
  return `${stats.expected} browser tests passed, 0 failed/flaky/skipped`;
}
