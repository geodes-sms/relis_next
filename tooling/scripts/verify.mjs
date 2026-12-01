import { pnpm } from "./quality-gate.mjs";

try {
  if (process.argv.slice(2).some((arg) => arg !== "--static")) throw new Error("Usage: pnpm verify [--static]");
  for (const script of [
    "context:check",
    "docs:check",
    "quality:scripts",
    "format:check",
    "architecture:check",
    "lint",
    "typecheck",
    "schema:check",
    "build",
  ])
    pnpm(["run", script]);
  if (!process.argv.includes("--static")) {
    for (const lane of ["coverage", "migration", "e2e"]) pnpm(["run", `test:${lane}`]);
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
