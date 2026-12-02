import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { runToCompletion } from "@relis/test-utils";

const manifest = JSON.parse(await readFile(new URL("../../../package.json", import.meta.url), "utf8")) as {
  scripts: Record<string, string>;
};
const scratchRoot = path.resolve(import.meta.dirname, "../../../artifacts/tmp/integration");
const roots: string[] = [];

afterEach(async () => {
  for (const root of roots.splice(0)) {
    if (path.dirname(root) !== scratchRoot || !path.basename(root).startsWith("relis-build-order-")) {
      throw new Error("Refusing to remove an unexpected fixture directory");
    }
    await rm(root, { recursive: true, force: true });
  }
});

async function workspace(command: "build" | "typecheck", rootCommand: string) {
  await mkdir(scratchRoot, { recursive: true });
  const root = await mkdtemp(path.join(scratchRoot, "relis-build-order-"));
  roots.push(root);
  await writeFile(path.join(root, "pnpm-workspace.yaml"), 'packages:\n  - "packages/*"\n');
  await writeFile(
    path.join(root, "package.json"),
    JSON.stringify({
      private: true,
      scripts: { [command]: rootCommand, "typecheck:tests": "node consumer.mjs tests" },
    }),
  );
  // Exclusive creation makes concurrent shared-output writers fail clearly,
  // rather than depending on catching a partially written declaration file.
  await writeFile(
    path.join(root, "writer.mjs"),
    `import { open, writeFile, unlink } from "node:fs/promises";
const lock = new URL("./writer.lock", import.meta.url);
let handle;
try { handle = await open(lock, "wx"); }
catch (error) {
  if (error.code !== "EEXIST") throw error;
  console.error("Concurrent shared-output writer");
  process.exit(1);
}
try {
  await writeFile(new URL("./output.txt", import.meta.url), "");
  await new Promise(resolve => setTimeout(resolve, 750));
  await writeFile(new URL("./output.txt", import.meta.url), "complete");
} finally { await handle.close(); await unlink(lock); }
`,
  );
  await writeFile(
    path.join(root, "consumer.mjs"),
    `import { readFile, appendFile } from "node:fs/promises";
if (await readFile(new URL("./output.txt", import.meta.url), "utf8") !== "complete") {
  throw new Error("Consumer read incomplete shared output");
}
await appendFile(new URL("./consumers.txt", import.meta.url), process.argv[2] + "\\n");
`,
  );
  for (const name of ["config", "first", "second"]) {
    const directory = path.join(root, "packages", name);
    await mkdir(directory, { recursive: true });
    const scripts =
      name === "config"
        ? { build: "node ../../writer.mjs", typecheck: "node ../../consumer.mjs config" }
        : {
            [command]: `pnpm --filter @relis/config build && node ../../consumer.mjs ${name}`,
          };
    await writeFile(
      path.join(directory, "package.json"),
      JSON.stringify({
        name: name === "config" ? "@relis/config" : `@fixture/${name}`,
        version: "1.0.0",
        scripts,
        ...(name === "config" ? {} : { dependencies: { "@relis/config": "workspace:*" } }),
      }),
    );
  }
  const result = await runToCompletion("pnpm", ["run", command], { cwd: root });
  return { result, root };
}

describe("root workspace shared-output ordering", () => {
  it.each(["build", "typecheck"] as const)("%s completes each shared rebuild before its consumers", async (command) => {
    const { result, root } = await workspace(command, manifest.scripts[command]!);
    expect(result.exitCode, result.stdout + result.stderr).toBe(0);
    const consumers = (await readFile(path.join(root, "consumers.txt"), "utf8")).trim().split("\n");
    expect(consumers).toContain("first");
    expect(consumers).toContain("second");
    if (command === "typecheck") expect(consumers.at(-1)).toBe("tests");
  });

  it("rejects overlapping shared-output writers in an unsafe parallel build", async () => {
    const { result } = await workspace("build", "pnpm -r --workspace-concurrency=2 build");
    expect(result.exitCode).not.toBe(0);
    expect(result.stdout + result.stderr).toContain("Concurrent shared-output writer");
  });
});
