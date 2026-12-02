import type * as EnvModule from "../../../packages/config/src/env-loader";
import type * as PortsModule from "../../../packages/config/src/ports";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const deps = vi.hoisted(() => ({
  api: vi.fn(),
  worker: vi.fn(),
  web: vi.fn(),
  publicWeb: vi.fn(),
  database: vi.fn(),
  target: vi.fn(),
  ports: vi.fn(),
}));
vi.mock("../../../packages/config/src/api", () => ({ loadApiConfig: deps.api }));
vi.mock("../../../packages/config/src/worker", () => ({ loadWorkerConfig: deps.worker }));
vi.mock("../../../packages/config/src/web", () => ({ loadWebRuntimeConfig: deps.web }));
vi.mock("../../../packages/config/src/public", () => ({ parsePublicWebConfig: deps.publicWeb }));
vi.mock("../../../packages/config/src/database", () => ({
  loadDatabaseConfig: deps.database,
  loadDatabaseConfigForTarget: deps.target,
}));
vi.mock("../../../packages/config/src/ports", async (importOriginal) => ({
  ...(await importOriginal<typeof PortsModule>()),
  checkPortConflicts: deps.ports,
}));
vi.mock("../../../packages/config/src/env-loader", async (importOriginal) => ({
  ...(await importOriginal<typeof EnvModule>()),
  loadEnvFiles: vi.fn(),
  findWorkspaceRoot: () => "/synthetic-workspace",
  resolveEffectiveEnv: (_mode: string, _path: string, env: NodeJS.ProcessEnv) => env,
}));
import { PortConflictError } from "../../../packages/config/src/ports";

let originalArgv: string[];
let output: ReturnType<typeof vi.spyOn>;
let errors: ReturnType<typeof vi.spyOn>;
let exit: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
  vi.resetModules();
  for (const mock of Object.values(deps)) mock.mockReset();
  originalArgv = process.argv;
  output = vi.spyOn(console, "log").mockImplementation(() => {});
  errors = vi.spyOn(console, "error").mockImplementation(() => {});
  exit = vi.spyOn(process, "exit").mockImplementation((code) => {
    throw new Error(`exit:${String(code)}`);
  });
});
afterEach(() => {
  process.argv = originalArgv;
  output.mockRestore();
  errors.mockRestore();
  exit.mockRestore();
});
async function run(args: string[]) {
  process.argv = [process.execPath, "relis-config", ...args];
  await import("../../../packages/config/src/cli");
}

describe("configuration CLI dispatch and safe failures", () => {
  it.each(["api", "worker", "web", "database"] as const)("checks %s using its owning validator", async (target) => {
    await run(["check", target, "--mode", "test"]);
    expect(deps[target]).toHaveBeenCalledWith(process.env);
    if (target === "web") expect(deps.publicWeb).toHaveBeenCalled();
    expect(output).toHaveBeenCalledWith(JSON.stringify({ code: "CONFIG_OK", process: target }));
  });
  it.each(["control", "project"])("uses the explicit %s database target", async (target) => {
    await run(["check", "database", "--target", target]);
    expect(deps.target).toHaveBeenCalledWith(target, process.env);
    expect(deps.database).not.toHaveBeenCalled();
  });
  it("checks API/web ports from independently resolved environments", async () => {
    await run(["check-ports"]);
    expect(deps.ports).toHaveBeenCalledWith(process.env, process.env);
    expect(output).toHaveBeenCalledWith(JSON.stringify({ code: "CONFIG_OK", process: "dev (api+web)" }));
  });
  it.each(
    [[], ["unknown"], ["check"], ["check", "unknown"], ["check", "database", "--target", "unknown"]].map((args) => ({
      args,
    })),
  )("rejects invalid command arguments: $args", async ({ args }) => {
    await expect(run(args)).rejects.toThrow("exit:2");
    expect(errors).toHaveBeenCalled();
    expect(output).not.toHaveBeenCalled();
  });
  it("prints only structured safe configuration diagnostics", async () => {
    const { ConfigValidationError } = await import("../../../packages/config/src/errors");
    deps.api.mockImplementation(() => {
      throw new ConfigValidationError("api", [{ variable: "API_HOST", category: "network" }]);
    });
    await expect(run(["check", "api"])).rejects.toThrow("exit:1");
    expect(errors).toHaveBeenCalledWith(
      JSON.stringify({ code: "CONFIG_INVALID", process: "api", categories: ["network"], variables: ["API_HOST"] }),
    );
  });
  it("reports port conflict diagnostics and stops", async () => {
    deps.ports.mockImplementation(() => {
      throw new PortConflictError();
    });
    await expect(run(["check-ports"])).rejects.toThrow("exit:1");
    expect(errors).toHaveBeenCalled();
  });
  it("propagates unexpected failures without claiming validation success", async () => {
    deps.worker.mockImplementation(() => {
      throw new Error("unexpected validator failure");
    });
    await expect(run(["check", "worker"])).rejects.toThrow("unexpected validator failure");
    expect(output).not.toHaveBeenCalled();
  });
});
