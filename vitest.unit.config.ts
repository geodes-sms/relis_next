import { defineConfig } from "vitest/config";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const webRequire = createRequire(new URL("./apps/web/package.json", import.meta.url));
const apiRequire = createRequire(new URL("./apps/api/package.json", import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      "@hono/node-server": apiRequire.resolve("@hono/node-server"),
      "@": fileURLToPath(new URL("./apps/web/src", import.meta.url)),
      "next/headers": webRequire.resolve("next/headers"),
      "next/font/google": webRequire.resolve("next/font/google"),
    },
  },
  test: {
    include: ["tests/unit/**/*.test.{ts,tsx}"],
    passWithNoTests: false,
    setupFiles: ["tests/setup/unit.ts"],
  },
});
