import { execFileSync } from "node:child_process";
import { beforeAll, describe, expect, it } from "vitest";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "../../..");
const cases = [
  ['Promise.resolve("unhandled");', "@typescript-eslint/no-floating-promises"],
  ['void Promise.resolve("still unhandled");', "@typescript-eslint/no-floating-promises"],
  ['const payload = JSON.parse("{}"); console.log(payload.secret);', "@typescript-eslint/no-unsafe-member-access"],
] as const;
const handled = 'Promise.resolve("safe").catch(() => { console.error("Operation failed"); });';
let rules: (string | null)[][];

beforeAll(() => {
  // Exercise the native Node/compiler loader used by the lint command. Vitest's
  // transformed process can resolve standard-library types differently on Linux.
  const output = execFileSync(
    process.execPath,
    [
      "--input-type=module",
      "-e",
      `import { ESLint } from "eslint";
       import { readFileSync } from "node:fs";
       import path from "node:path";
       const eslint = new ESLint({ cwd: process.cwd() });
       const rules = [];
       for (const code of JSON.parse(readFileSync(0, "utf8"))) {
         const results = await eslint.lintText(code, { filePath: path.join(process.cwd(), "apps/api/src/app.ts") });
         rules.push(results.flatMap(result => result.messages.map(message => message.ruleId)));
       }
       console.log(JSON.stringify(rules));`,
    ],
    { cwd: root, encoding: "utf8", input: JSON.stringify([...cases.map(([code]) => code), handled]) },
  );
  const parsed: unknown = JSON.parse(output);
  if (!Array.isArray(parsed) || parsed.length !== cases.length + 1) throw new Error("Missing native lint evidence");
  rules = parsed.map((entry: unknown) => {
    if (!Array.isArray(entry) || !entry.every((rule: unknown) => rule === null || typeof rule === "string"))
      throw new Error("Invalid native lint evidence");
    return entry as (string | null)[];
  });
});

describe("shared type-aware lint policy", () => {
  it.each(cases)("rejects unsafe production code: %s", (code, rule) => {
    const index = cases.findIndex(([snippet]) => snippet === code);
    expect(rules[index]).toContain(rule);
  });
  it("accepts intentionally handled asynchronous work", () => {
    expect(rules[cases.length]).toEqual([]);
  });
});
