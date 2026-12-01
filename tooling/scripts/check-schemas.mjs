import { pnpm } from "./quality-gate.mjs";

try {
  for (const target of ["control", "project"]) {
    // Prisma validate does not connect. These synthetic URLs satisfy config loading only.
    pnpm(
      ["--filter", "@relis/database", "exec", "prisma", "validate", "--config", `prisma/${target}/prisma.config.ts`],
      {
        env: {
          ...process.env,
          CONTROL_DATABASE_URL: "postgresql://schema:validation@127.0.0.1:1/control",
          PROJECT_DATABASE_URL: "postgresql://schema:validation@127.0.0.1:1/project",
        },
      },
    );
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
