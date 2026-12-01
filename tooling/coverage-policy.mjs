import { readdir } from "node:fs/promises";
import path from "node:path";

// Raise these together with the recorded engineering decision; never ratchet them down to fit a report.
export const coverageThresholds = Object.freeze({ statements: 90, branches: 90, functions: 90, lines: 90 });
export const coverageInclude = [
  "apps/*/src/**/*.{ts,tsx,mts,cts,js,jsx,mjs,cjs}",
  "packages/*/src/**/*.{ts,tsx,mts,cts,js,jsx,mjs,cjs}",
];
export const coverageExclude = ["**/*.d.ts", "**/*.d.mts", "**/*.d.cts"];

/** Independently enumerate runtime sources so newly unimported files cannot disappear from the gate. */
export async function runtimeSources(root) {
  const sources = [];
  async function visit(directory) {
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      const location = path.join(directory, entry.name);
      if (entry.isDirectory()) await visit(location);
      else if (/\.(?:[cm]?[jt]s|[jt]sx)$/.test(entry.name) && !/\.d\.[cm]?ts$/.test(entry.name)) sources.push(location);
    }
  }
  for (const group of ["apps", "packages"]) {
    for (const entry of await readdir(path.join(root, group), { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      try {
        await visit(path.join(root, group, entry.name, "src"));
      } catch (error) {
        if (error.code !== "ENOENT") throw error;
      }
    }
  }
  return sources;
}

/** Fail closed on missing source, empty/invalid data, or a rounded percentage hiding a shortfall. */
export function evaluateCoverage(summary, sourcePaths) {
  if (!sourcePaths.length) throw new Error("Coverage requires runtime source files.");
  for (const source of sourcePaths) {
    if (!Object.hasOwn(summary, source)) throw new Error(`Coverage omitted runtime source: ${source}`);
  }
  const results = [];
  for (const [metric, minimum] of Object.entries(coverageThresholds)) {
    for (const key of ["total", ...sourcePaths]) {
      const counts = summary[key]?.[metric];
      if (
        !counts ||
        !Number.isInteger(counts.total) ||
        !Number.isInteger(counts.covered) ||
        counts.total < 0 ||
        counts.covered < 0 ||
        counts.covered > counts.total ||
        counts.skipped !== 0
      ) {
        throw new Error(`Invalid coverage counts: ${key} ${metric}`);
      }
    }
    const { total, covered } = summary.total[metric];
    if (!total) throw new Error(`Empty ${metric} coverage is not passing evidence.`);
    if (covered * 100 < minimum * total)
      throw new Error(`${metric} coverage ${((covered / total) * 100).toFixed(2)}% is below ${minimum}%.`);
    results.push(`${metric} ${((covered / total) * 100).toFixed(2)}%`);
  }
  return `Coverage passed: ${results.join(", ")} (minimum 90% each).`;
}
