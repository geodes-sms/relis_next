import { EventEmitter } from "node:events";
import { fileURLToPath } from "node:url";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type * as ConfigModule from "@relis/config";

const deps = vi.hoisted(() => ({ spawn: vi.fn(), config: vi.fn(), env: vi.fn() }));
vi.mock("node:child_process", () => ({ spawn: deps.spawn }));
vi.mock("@relis/config", async (importOriginal) => ({
  ...(await importOriginal<typeof ConfigModule>()),
  loadDatabaseConfigForTarget: deps.config,
  loadEnvFiles: deps.env,
}));
import { ConfigValidationError } from "@relis/config";
import { defaultRunPrisma, runMigrate } from "../../../packages/database/src/migrate";

let child: EventEmitter;
let errors: ReturnType<typeof vi.spyOn>;
let exit: ReturnType<typeof vi.spyOn>;
let originalArgv: string[];
let originalExitCode: typeof process.exitCode;
beforeEach(() => {
  vi.resetModules();
  child = new EventEmitter();
  deps.spawn.mockReset().mockReturnValue(child);
  deps.config.mockReset().mockReturnValue({ DATABASE_URL: "postgresql://fixture:fixture@localhost/control" });
  deps.env.mockReset();
  originalArgv = process.argv;
  originalExitCode = process.exitCode;
  errors = vi.spyOn(console, "error").mockImplementation(() => {});
  exit = vi.spyOn(process, "exit").mockImplementation((code) => {
    throw new Error(`exit:${String(code)}`);
  });
});
afterEach(() => {
  errors.mockRestore();
  exit.mockRestore();
  process.argv = originalArgv;
  process.exitCode = originalExitCode;
});

describe("migration entry orchestration with injected process boundary", () => {
  it.each([
    { code: 0, signal: null, expected: 0 },
    { code: 7, signal: null, expected: 7 },
    { code: null, signal: null, expected: 1 },
    { code: null, signal: "SIGTERM", expected: 1 },
  ])("propagates a downstream outcome without inventing success: %j", async ({ code, signal, expected }) => {
    const completion = defaultRunPrisma(["migrate", "deploy"], { FIXTURE: "owned" });
    child.emit("exit", code, signal);
    expect(await completion).toBe(expected);
    expect(deps.spawn).toHaveBeenCalledWith(
      process.execPath,
      [expect.stringMatching(/prisma[/\\]build[/\\]index\.js$/), "migrate", "deploy"],
      { stdio: "inherit", env: { FIXTURE: "owned" } },
    );
  });

  it("rejects when Prisma cannot be spawned", async () => {
    const completion = defaultRunPrisma([], {});
    child.emit("error", new Error("synthetic spawn failure"));
    await expect(completion).rejects.toThrow("synthetic spawn failure");
  });

  it("does not invoke Prisma after configuration rejection and propagates unexpected validator failures", async () => {
    deps.config.mockImplementationOnce(() => {
      throw new ConfigValidationError("database", [{ variable: "CONTROL_DATABASE_URL", category: "database" }]);
    });
    expect(await runMigrate("control", {})).toBe(1);
    expect(deps.spawn).not.toHaveBeenCalled();
    deps.config.mockImplementationOnce(() => {
      throw new Error("unexpected validator failure");
    });
    await expect(runMigrate("control", {})).rejects.toThrow("unexpected validator failure");
    expect(deps.spawn).not.toHaveBeenCalled();
  });

  async function runEntry(target?: string) {
    process.argv = [
      process.execPath,
      fileURLToPath(new URL("../../../packages/database/src/migrate.ts", import.meta.url)),
      ...(target ? [target] : []),
    ];
    await import("../../../packages/database/src/migrate");
  }

  it.each([undefined, "unknown"])("rejects an invalid CLI target before loading configuration: %j", async (target) => {
    await runEntry(target);
    await vi.waitFor(() => expect(exit).toHaveBeenCalledWith(2));
    expect(errors).toHaveBeenCalledWith("Usage: migrate <control|project>");
    expect(deps.env).not.toHaveBeenCalled();
    expect(deps.spawn).not.toHaveBeenCalled();
  });

  it("loads configuration before Prisma and propagates its nonzero exit", async () => {
    deps.spawn.mockImplementation(() => {
      queueMicrotask(() => child.emit("exit", 7, null));
      return child;
    });
    await runEntry("project");
    await vi.waitFor(() => expect(exit).toHaveBeenCalledWith(7));
    expect(deps.env.mock.invocationCallOrder[0]).toBeLessThan(deps.config.mock.invocationCallOrder[0]);
    expect(deps.config.mock.invocationCallOrder[0]).toBeLessThan(deps.spawn.mock.invocationCallOrder[0]);
  });

  it("maps unexpected entry failure to a safe diagnostic and nonzero status", async () => {
    deps.config.mockImplementation(() => {
      throw new Error("sensitive internal failure");
    });
    await runEntry("control");
    await vi.waitFor(() => expect(process.exitCode).toBe(1));
    expect(errors).toHaveBeenCalledWith("Database migration failed; inspect the preceding safe diagnostics.");
    expect(JSON.stringify(errors.mock.calls)).not.toContain("sensitive internal failure");
  });
});
