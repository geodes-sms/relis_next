import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import { typedLint } from "../../tooling/lint/typescript.mjs";

const eslintConfig = defineConfig([
  // Use one TypeScript parser/plugin instance through the shared policy.
  ...nextVitals.filter((config) => config.name !== "next/typescript"),
  ...typedLint,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
