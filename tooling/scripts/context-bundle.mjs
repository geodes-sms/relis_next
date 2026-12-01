import { createHash } from "node:crypto";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const contextFiles = [
  "engineering-guide.md",
  "project-structure.md",
  "stack.yml",
  "decisions.md",
  "testing-policy.md",
];
const digest = (bytes) => createHash("sha256").update(bytes).digest("hex");
const appRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

/**
 * Publish exact canonical bytes, or verify every required file against its manifest/source.
 * @param {{ source?: string, target?: string, check?: boolean }} options
 */
export async function contextBundle({ source, target = path.join(appRoot, "docs/engineering"), check = false }) {
  if (!check && !source) throw new Error("Publishing requires --source <canonical context directory>.");
  if (check) {
    const manifest = JSON.parse(await readFile(path.join(target, "manifest.json"), "utf8"));
    if (manifest.schemaVersion !== 1 || manifest.repository !== "https://github.com/geodes-sms/relis_migration") {
      throw new Error("Invalid context manifest provenance/version.");
    }
    if (Object.keys(manifest.files).sort().join() !== [...contextFiles].sort().join())
      throw new Error("Context manifest must list exactly the required documents.");
    for (const name of contextFiles) {
      const bytes = await readFile(path.join(target, name));
      if (digest(bytes) !== manifest.files[name])
        throw new Error(`Context snapshot was edited without publication: ${name}`);
      if (source && !bytes.equals(await readFile(path.join(source, name))))
        throw new Error(`Canonical context drift: ${name}`);
    }
    return;
  }
  // Read every source first: a missing source must not partially update the snapshot.
  const documents = await Promise.all(
    contextFiles.map(async (name) => {
      const bytes = await readFile(path.join(source, name));
      if (bytes.includes(13)) throw new Error(`Canonical context must use LF line endings: ${name}`);
      return [name, bytes];
    }),
  );
  await mkdir(target, { recursive: true });
  const files = {};
  for (const [name, bytes] of documents) {
    await writeFile(path.join(target, name), bytes);
    files[name] = digest(bytes);
  }
  await writeFile(
    path.join(target, "manifest.json"),
    `${JSON.stringify({ schemaVersion: 1, repository: "https://github.com/geodes-sms/relis_migration", directory: "context", files }, null, 2)}\n`,
  );
  await writeFile(
    path.join(target, "README.md"),
    "# Checked engineering context\n\nThese documents are exact generated copies of the canonical ReLiS migration context.\nDo not edit them independently. See [development](../development.md) for publication\nand integrity checks. The manifest verifies content, not approval or remote freshness.\n",
  );
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  try {
    if (args.some((arg, i) => arg !== "--check" && arg !== "--source" && args[i - 1] !== "--source"))
      throw new Error("Usage: context-bundle.mjs [--check] [--source <directory>]");
    const sourceIndex = args.indexOf("--source");
    if (sourceIndex !== -1 && (!args[sourceIndex + 1] || args[sourceIndex + 1].startsWith("--")))
      throw new Error("--source requires a directory.");
    await contextBundle({
      check: args.includes("--check"),
      source: sourceIndex === -1 ? undefined : path.resolve(args[sourceIndex + 1]),
    });
    console.log("Context snapshot verified/published.");
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
