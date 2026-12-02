import js from "@eslint/js";
import globals from "globals";
import { typedLint } from "./tooling/lint/typescript.mjs";

export default [
  {
    ignores: [
      "**/node_modules/**",
      "**/dist/**",
      "**/.next/**",
      "packages/database/generated/**",
      "apps/web/**",
      "artifacts/**",
      "test-results/**",
    ],
  },
  { ...js.configs.recommended, files: ["**/*.{js,mjs,cjs}"] },
  ...typedLint,
  { languageOptions: { globals: { ...globals.node, ...globals.es2022 } } },
];
