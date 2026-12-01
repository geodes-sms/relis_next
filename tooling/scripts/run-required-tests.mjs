import { mkdir, readFile, rm } from "node:fs/promises";
import path from "node:path";
import { appRoot, evaluateReport, pnpm } from "./quality-gate.mjs";
import { evaluateCoverage, runtimeSources } from "../coverage-policy.mjs";

const lane = process.argv[2];
try {
  if (!["unit", "integration", "coverage", "migration", "e2e"].includes(lane))
    throw new Error("Select unit, integration, coverage, migration, or e2e.");
  const reportPath = path.join(appRoot, "artifacts/quality", `${lane}.json`);
  const scratchPath = path.join(appRoot, "artifacts/tmp", lane);
  await mkdir(path.dirname(reportPath), { recursive: true });
  await mkdir(scratchPath, { recursive: true });
  // Keep compiler/process fixtures on the workspace volume, rather than a possibly full OS drive.
  const options = { env: { ...process.env, TEMP: scratchPath, TMP: scratchPath, TMPDIR: scratchPath } };
  // A failed run must never reuse a stale passing report.
  await rm(reportPath, { force: true });
  const coveragePath = path.resolve(appRoot, "artifacts/coverage");
  if (lane === "coverage") {
    // The fixed, resolved target is this application's owned report directory only.
    if (path.relative(appRoot, coveragePath) !== path.join("artifacts", "coverage"))
      throw new Error("Unsafe coverage report path.");
    await rm(coveragePath, { recursive: true, force: true });
  }
  pnpm(["--filter", "@relis/config", "build"], options);
  if (lane !== "unit") {
    pnpm(["--filter", "@relis/database", "generate:control"], options);
  }
  if (lane === "e2e") {
    pnpm(["exec", "playwright", "test", "--reporter=list,json"], {
      env: { ...options.env, PLAYWRIGHT_JSON_OUTPUT_FILE: reportPath },
    });
  } else {
    pnpm(
      [
        "exec",
        "vitest",
        "run",
        "--config",
        `vitest.${lane}.config.ts`,
        "--reporter=default",
        "--reporter=json",
        "--outputFile",
        reportPath,
      ],
      options,
    );
  }
  console.log(evaluateReport(lane === "e2e" ? "playwright" : "vitest", JSON.parse(await readFile(reportPath, "utf8"))));
  if (lane === "coverage") {
    console.log(
      evaluateCoverage(
        JSON.parse(await readFile(path.join(coveragePath, "coverage-summary.json"), "utf8")),
        await runtimeSources(appRoot),
      ),
    );
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
