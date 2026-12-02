import { mkdtemp, mkdir, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { checkArchitecture } from "../../../tooling/lint/architecture.mjs";

const roots: string[] = [];
afterEach(async () => {
  await Promise.all(roots.splice(0).map((root) => rm(root, { recursive: true, force: true })));
});

async function fixture(files: Record<string, string>, extraDependencies: Record<string, string> = {}) {
  const root = await mkdtemp(path.join(tmpdir(), "relis-architecture-"));
  roots.push(root);
  for (const [directory, name] of Object.entries({
    "apps/web": "web",
    "apps/api": "api",
    "apps/worker": "@relis/worker",
    "packages/contracts": "@relis/contracts",
    "packages/config": "@relis/config",
    "packages/database": "@relis/database",
    "packages/test-utils": "@relis/test-utils",
  })) {
    await mkdir(path.join(root, directory, "src"), { recursive: true });
    await writeFile(
      path.join(root, directory, "package.json"),
      JSON.stringify({
        name,
        exports: { ".": "./src/index.ts", ...(name === "@relis/config" ? { "./public": "./src/public.ts" } : {}) },
        dependencies: name === "web" ? extraDependencies : {},
      }),
    );
  }
  for (const [file, content] of Object.entries(files)) {
    await mkdir(path.dirname(path.join(root, file)), { recursive: true });
    await writeFile(path.join(root, file), content);
  }
  return checkArchitecture(root);
}

describe("executable dependency and ownership contracts", () => {
  it("accepts public browser contracts and type-only cycles", async () => {
    const result = await fixture({
      "apps/web/src/app/page.ts":
        'import { schema } from "@relis/contracts"; import { config } from "@relis/config/public";',
      "packages/contracts/src/index.ts": 'export const schema = {}; export type { Example } from "./types.js";',
      "packages/contracts/src/types.ts":
        'import type { schema } from "./index.js"; export type Example = typeof schema;',
      "packages/config/src/public.ts": "export const config = {};",
    });
    expect(result.findings).toEqual([]);
  });
  it.each([
    ['import { client } from "@relis/database";', "web-server-boundary"],
    ['export * from "@relis/config";', "web-server-boundary"],
    ['const database = import("@relis/database");', "web-server-boundary"],
    ['type Client = import("@prisma/client").PrismaClient;', "web-server-boundary"],
    ['const fs = require("node:fs");', "web-server-boundary"],
    ["const feature = import(getModuleName());", "literal-import"],
  ])("rejects prohibited browser dependencies: %s", async (code, rule) => {
    const result = await fixture({ "apps/web/src/app/page.ts": code });
    expect(result.findings).toContainEqual(expect.objectContaining({ rule }));
  });
  it("rejects private relative imports and dependencies on applications", async () => {
    const result = await fixture({
      "packages/contracts/src/index.ts": 'export * from "../../../apps/api/src/app.js";',
      "apps/api/src/app.ts": "export const app = {};",
      "apps/web/src/app/page.ts": 'import { app } from "../../../api/src/app.js";',
    });
    expect(result.findings).toContainEqual(expect.objectContaining({ rule: "application-boundary" }));
    expect(result.findings).toContainEqual(expect.objectContaining({ rule: "public-exports" }));
  });
  it("rejects runtime cycles while ignoring import-looking comments", async () => {
    const result = await fixture({
      "packages/contracts/src/index.ts": 'export * from "./other.js"; // import("node:fs")',
      "packages/contracts/src/other.ts": 'export * from "./index.js";',
    });
    expect(result.findings.map((finding: { rule: string }) => finding.rule)).toEqual(["runtime-cycle"]);
  });
  it("resolves TS path aliases before enforcing workspace boundaries", async () => {
    const result = await fixture({
      "tsconfig.json": JSON.stringify({ compilerOptions: { paths: { "internal-api": ["./apps/api/src/app.ts"] } } }),
      "packages/contracts/src/index.ts": 'import "internal-api";',
      "apps/api/src/app.ts": "export const app = {};",
    });
    expect(result.findings).toContainEqual(expect.objectContaining({ rule: "application-boundary" }));
  });
  it("rejects indirect server imports through a shared browser dependency", async () => {
    const result = await fixture({
      "apps/web/src/app/page.ts": 'import "@relis/contracts";',
      "packages/contracts/src/index.ts": 'import "node:fs";',
    });
    expect(result.findings).toContainEqual(expect.objectContaining({ rule: "web-transitive" }));
  });
  it.each(["process.env.SESSION_SECRET", "process.env[secretName]", 'process["env"].CONTROL_DATABASE_URL'])(
    "rejects nonpublic browser environment reads: %s",
    async (expression) => {
      const result = await fixture({ "apps/web/src/app/page.ts": `const secret = ${expression};` });
      expect(result.findings).toContainEqual(expect.objectContaining({ rule: "browser-environment" }));
    },
  );
  it("keeps low-level platform and shared UI independent of features", async () => {
    const result = await fixture({
      "apps/api/src/platform/audit/index.ts": 'import "../../modules/projects/service.js";',
      "apps/api/src/modules/projects/service.ts": "export const service = {};",
      "apps/web/src/shared/ui.ts": 'import "../features/projects/model.js";',
      "apps/web/src/features/projects/model.ts": "export const model = {};",
    });
    expect(result.findings).toContainEqual(expect.objectContaining({ rule: "platform-direction" }));
    expect(result.findings).toContainEqual(expect.objectContaining({ rule: "shared-direction" }));
  });
  it("keeps transactions and persistence construction out of HTTP presentation", async () => {
    const result = await fixture({
      "apps/api/src/modules/projects/routes.ts": 'import "@relis/database"; db.$transaction([]);',
    });
    expect(result.findings).toContainEqual(expect.objectContaining({ rule: "http-persistence" }));
    expect(result.findings).toContainEqual(expect.objectContaining({ rule: "transaction-owner" }));
  });
  it("rejects mixing Control and Project clients and shipping test dependencies", async () => {
    const result = await fixture(
      {
        "packages/database/src/control/client.ts": 'import "../../generated/project-client/client.js";',
        "apps/api/src/app.ts": 'import "@relis/test-utils";',
      },
      { "@relis/test-utils": "workspace:*" },
    );
    expect(result.findings).toContainEqual(expect.objectContaining({ rule: "database-target" }));
    expect(result.findings).toContainEqual(expect.objectContaining({ rule: "test-only" }));
    expect(result.findings).toContainEqual(expect.objectContaining({ rule: "workspace-dependency" }));
  });
});
