import { fileURLToPath } from "node:url";
import tseslint from "typescript-eslint";

/** One type-aware policy shared by Node workspaces, tests, and Next.js. */
export const typedLint = [
  ...tseslint.configs.recommended.map((config) => ({ ...config, files: ["**/*.{ts,tsx,mts}"] })),
  ...tseslint.configs.recommendedTypeChecked.map((config) => ({
    ...config,
    files: ["apps/**/*.{ts,tsx,mts}", "packages/**/*.{ts,tsx,mts}", "src/**/*.{ts,tsx,mts}", "scripts/**/*.mts"],
  })),
  {
    files: ["**/*.{ts,tsx,mts}"],
    languageOptions: {
      parserOptions: {
        project: ["./tsconfig.eslint.json"],
        tsconfigRootDir: fileURLToPath(new URL("../../", import.meta.url)),
      },
    },
    rules: {
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_", caughtErrorsIgnorePattern: "^_" }],
      "@typescript-eslint/no-floating-promises": ["error", { ignoreVoid: false }],
      "@typescript-eslint/no-misused-promises": "error",
      "@typescript-eslint/await-thenable": "error",
      "@typescript-eslint/consistent-type-imports": "error",
    },
  },
];
