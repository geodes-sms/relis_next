import { afterEach, describe, expect, it } from "vitest";
import { mkdtemp, readFile, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { contextBundle, contextFiles } from "../../../tooling/scripts/context-bundle.mjs";

const roots: string[] = [];
afterEach(async () => {
  for (const root of roots.splice(0)) {
    if (!path.resolve(root).startsWith(path.join(tmpdir(), "relis-context-test-")))
      throw new Error("Refusing cleanup outside the disposable test prefix.");
    await rm(root, { recursive: true, force: true });
  }
});

async function fixture() {
  const source = await mkdtemp(path.join(tmpdir(), "relis-context-test-"));
  roots.push(source);
  const target = path.join(source, "snapshot");
  for (const name of contextFiles) await writeFile(path.join(source, name), `canonical ${name}\n`);
  return { source, target };
}

describe("published engineering context", () => {
  it("preserves exact source bytes and supports standalone integrity checking", async () => {
    const { source, target } = await fixture();
    await contextBundle({ source, target });
    await contextBundle({ target, check: true });
    await contextBundle({ source, target, check: true });
    expect(await readFile(path.join(target, "stack.yml"), "utf8")).toBe("canonical stack.yml\n");
  });
  it("detects both edited snapshots and newer canonical guidance", async () => {
    const { source, target } = await fixture();
    await contextBundle({ source, target });
    await writeFile(path.join(source, "decisions.md"), "new decision\n");
    await expect(contextBundle({ source, target, check: true })).rejects.toThrow(/drift/);
    await writeFile(path.join(target, "stack.yml"), "unpublished edit\n");
    await expect(contextBundle({ target, check: true })).rejects.toThrow(/edited/);
  });
  it("rejects incomplete manifests and missing canonical documents", async () => {
    const { source, target } = await fixture();
    await contextBundle({ source, target });
    await writeFile(
      path.join(target, "manifest.json"),
      JSON.stringify({ schemaVersion: 1, repository: "https://github.com/geodes-sms/relis_migration", files: {} }),
    );
    await expect(contextBundle({ target, check: true })).rejects.toThrow(/exactly/);
    await rm(path.join(source, "stack.yml"));
    await expect(contextBundle({ source, target })).rejects.toThrow();
  });
  it("rejects platform-dependent canonical line endings before publishing", async () => {
    const { source, target } = await fixture();
    await writeFile(path.join(source, "stack.yml"), "unstable\r\n");
    await expect(contextBundle({ source, target })).rejects.toThrow(/LF line endings/);
  });
});
