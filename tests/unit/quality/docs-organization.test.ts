import { execFileSync, spawnSync } from "node:child_process";
import { mkdtemp, mkdir, rm, writeFile, unlink } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { validateApplicationDocs } from "../../../tooling/scripts/check-docs.mjs";

const checker = fileURLToPath(new URL("../../../tooling/scripts/check-docs.mjs", import.meta.url));

function documents(extra: Record<string, string> = {}) {
  return new Map(
    Object.entries({
      "README.md": "[Users](docs/users.md) [Developers](docs/developer.md)",
      "docs/users.md": "[Recovery](help/recovery.md)",
      "docs/developer.md": "[Users](users.md)",
      "docs/help/recovery.md": "[Home](../../README.md)",
      ...extra,
    }),
  );
}

describe("application documentation ownership and discovery", () => {
  it("accepts navigable topic guides, cycles, and external context URLs", () => {
    const docs = documents({
      "docs/developer.md": "[Context](https://github.com/example/migration) [Users](users.md)",
    });
    expect(validateApplicationDocs(docs, [...docs.keys(), "tooling/scripts/build.mjs"])).toEqual([]);
  });

  it("rejects an orphaned guide even when it links back to the index", () => {
    const docs = documents({ "docs/hidden.md": "[Home](../README.md)" });
    expect(validateApplicationDocs(docs, [...docs.keys()])).toEqual([
      "docs/hidden.md: topic guide is not reachable from README.md",
    ]);
  });

  it.each([
    "AGENTS.md",
    "packages/config/CLAUDE.md",
    "context/stack.yml",
    "docs/engineering/manifest.json",
    ".claude/settings.json",
    "docs/adr/001.md",
  ])("rejects context artifacts independently of whether they are Markdown: %s", (file) => {
    const docs = documents();
    expect(validateApplicationDocs(docs, [...docs.keys(), file]).join("\n")).toContain(
      `${file}: agent/migration context belongs in relis_migration`,
    );
  });

  it.each([
    "../../relis_migration/context/testing-policy.md",
    "/shared/setup.md",
    "../../shared/setup.md",
    "..\\..\\shared\\setup.md",
  ])("rejects local references outside the standalone checkout: %s", (target) => {
    const docs = documents({ "docs/developer.md": `[Policy](${target})` });
    expect(validateApplicationDocs(docs, [...docs.keys()]).join("\n")).toContain("requires an external checkout");
  });

  it("requires a root README as the application index", () => {
    const docs = new Map([["docs/users.md", "User guide"]]);
    expect(validateApplicationDocs(docs, [...docs.keys()])).toContain(
      "README.md: missing application documentation index",
    );
  });

  it("checks a standalone Git checkout, catches a missing target, and ignores removed indexed files", async () => {
    const scratch = path.resolve(os.tmpdir());
    const root = await mkdtemp(path.join(scratch, "relis-docs-"));
    try {
      await mkdir(path.join(root, "docs"));
      await writeFile(path.join(root, "package.json"), JSON.stringify({ name: "relis-next" }));
      await writeFile(path.join(root, "README.md"), "[Setup](docs/setup.md)");
      await writeFile(path.join(root, "docs/setup.md"), "Standalone setup");
      await writeFile(path.join(root, "AGENTS.md"), "Obsolete context");
      execFileSync("git", ["init", "--quiet"], { cwd: root });
      execFileSync("git", ["add", "."], { cwd: root });
      await unlink(path.join(root, "AGENTS.md"));

      const check = () => spawnSync(process.execPath, [checker, root], { encoding: "utf8" });
      expect(check().status).toBe(0);
      await writeFile(path.join(root, "docs/setup.md"), "[Missing](missing.md)");
      const failed = check();
      expect(failed.status).toBe(1);
      expect(failed.stderr).toContain("docs/setup.md: missing.md");
    } finally {
      // Delete only the verified, uniquely owned fixture under the selected scratch root.
      if (path.dirname(root) !== scratch || !path.basename(root).startsWith("relis-docs-"))
        throw new Error("Unexpected documentation fixture path");
      await rm(root, { recursive: true, force: true });
    }
  });
});
