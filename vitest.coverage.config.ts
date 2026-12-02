import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";
import { createRequire } from "node:module";
import { coverageExclude, coverageInclude, coverageThresholds } from "./tooling/coverage-policy.mjs";

const webRequire = createRequire(new URL("./apps/web/package.json", import.meta.url));
const apiRequire = createRequire(new URL("./apps/api/package.json", import.meta.url));

/** Coverage combines unit and integration evidence over all handwritten runtime TypeScript. */
export default defineConfig({
  resolve: {
    alias: [
      { find: /^@hono\/node-server$/, replacement: apiRequire.resolve("@hono/node-server") },
      { find: /^@\//, replacement: fileURLToPath(new URL("./apps/web/src/", import.meta.url)) },
      { find: /^next\/headers$/, replacement: webRequire.resolve("next/headers") },
      { find: /^next\/font\/google$/, replacement: webRequire.resolve("next/font/google") },
      {
        find: /^@relis\/config\/public$/,
        replacement: fileURLToPath(new URL("./packages/config/src/public.ts", import.meta.url)),
      },
      {
        find: /^@relis\/config$/,
        replacement: fileURLToPath(new URL("./packages/config/src/index.ts", import.meta.url)),
      },
    ],
  },
  test: {
    projects: [
      {
        extends: true,
        test: { name: "unit", include: ["tests/unit/**/*.test.{ts,tsx}"], setupFiles: ["tests/setup/unit.ts"] },
      },
      {
        extends: true,
        test: {
          name: "integration",
          include: ["tests/integration/**/*.test.ts"],
          setupFiles: ["tests/setup/integration.ts"],
        },
      },
    ],
    testTimeout: 60000,
    hookTimeout: 120000,
    fileParallelism: false,
    passWithNoTests: false,
    coverage: {
      enabled: true,
      provider: "v8",
      include: coverageInclude,
      exclude: coverageExclude,
      reportsDirectory: "artifacts/coverage",
      reporter: ["text-summary", "json", "json-summary", "html", "lcov"],
      reportOnFailure: true,
      thresholds: { ...coverageThresholds, autoUpdate: false },
    },
  },
});
