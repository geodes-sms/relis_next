import { ESLint } from "eslint";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "../../..");
// These probes repeatedly replace the same file's text. They need mutable
// Programs even when CI=true would normally infer an immutable CLI run.
const eslint = new ESLint({
  cwd: root,
  overrideConfig: {
    languageOptions: { parserOptions: { disallowAutomaticSingleRunInference: true } },
  },
});
const originalCI = process.env.CI;
beforeAll(() => {
  process.env.CI = "true";
});
afterAll(() => {
  if (originalCI === undefined) delete process.env.CI;
  else process.env.CI = originalCI;
});

describe("shared type-aware lint policy under CI", () => {
  it.each([
    ['Promise.resolve("unhandled");', "@typescript-eslint/no-floating-promises"],
    ['void Promise.resolve("still unhandled");', "@typescript-eslint/no-floating-promises"],
    ['const payload = JSON.parse("{}"); console.log(payload.secret);', "@typescript-eslint/no-unsafe-member-access"],
  ])("rejects unsafe production code: %s", async (code, rule) => {
    const results = await eslint.lintText(code, { filePath: path.join(root, "apps/api/src/app.ts") });
    expect(results.flatMap((result) => result.messages.map((message) => message.ruleId))).toContain(rule);
  });
  it("accepts intentionally handled asynchronous work", async () => {
    const results = await eslint.lintText(
      'Promise.resolve("safe").catch(() => { console.error("Operation failed"); });',
      { filePath: path.join(root, "apps/api/src/app.ts") },
    );
    expect(results.flatMap((result) => result.messages)).toEqual([]);
  });
});
