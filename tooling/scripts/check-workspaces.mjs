import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { appRoot } from "./quality-gate.mjs";

export function validateWorkspace(name, manifest) {
  for (const script of ["lint", "typecheck"]) {
    if (!manifest.scripts?.[script]?.trim()) throw new Error(`${name} is missing required ${script} script.`);
  }
  for (const [script, command] of Object.entries(manifest.scripts ?? {})) {
    if (/--passWithNoTests\b/.test(command)) throw new Error(`${name}:${script} permits empty required test evidence.`);
  }
}

if (process.argv[1]?.endsWith("check-workspaces.mjs")) {
  try {
    let count = 0;
    for (const parent of ["apps", "packages"]) {
      for (const entry of await readdir(path.join(appRoot, parent), { withFileTypes: true })) {
        if (!entry.isDirectory()) continue;
        const manifest = JSON.parse(await readFile(path.join(appRoot, parent, entry.name, "package.json"), "utf8"));
        validateWorkspace(manifest.name, manifest);
        count += 1;
      }
    }
    console.log(`${count} workspaces have explicit lint/typecheck coverage; tests are discovered once from the root.`);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
