import type * as ConfigModule from "@relis/config";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ConfigValidationError } from "@relis/config";

const deps = vi.hoisted(() => ({ api: vi.fn(), worker: vi.fn(), env: vi.fn(), serve: vi.fn(), on: vi.fn() }));
vi.mock("@relis/config", async (importOriginal) => ({
  ...(await importOriginal<typeof ConfigModule>()),
  loadApiConfig: deps.api,
  loadWorkerConfig: deps.worker,
  loadEnvFiles: deps.env,
}));
vi.mock("@hono/node-server", () => ({ serve: deps.serve }));
let errors: ReturnType<typeof vi.spyOn>;
let output: ReturnType<typeof vi.spyOn>;
let exit: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
  vi.resetModules();
  deps.api.mockReset().mockReturnValue({
    NODE_ENV: "test",
    API_HOST: "127.0.0.1",
    API_PORT: 3001,
    API_CORS_ORIGIN: "http://localhost:3000",
  });
  deps.worker.mockReset().mockReturnValue({ NODE_ENV: "test" });
  deps.on.mockReset();
  deps.env.mockReset();
  deps.serve.mockReset().mockImplementation((_options, ready: (info: { address: string; port: number }) => void) => {
    ready({ address: "127.0.0.1", port: 3001 });
    return { on: deps.on };
  });
  errors = vi.spyOn(console, "error").mockImplementation(() => {});
  output = vi.spyOn(console, "log").mockImplementation(() => {});
  exit = vi.spyOn(process, "exit").mockImplementation((code) => {
    throw new Error(`exit:${String(code)}`);
  });
});
afterEach(() => {
  errors.mockRestore();
  output.mockRestore();
  exit.mockRestore();
});

describe("API and worker startup orchestration with injected process collaborators", () => {
  it("validates API configuration before starting a listener and maps bind errors safely", async () => {
    await import("../../../apps/api/src/main");
    expect(deps.api.mock.invocationCallOrder[0]).toBeLessThan(deps.serve.mock.invocationCallOrder[0]);
    expect(output).toHaveBeenCalledWith("ReLiS API running on http://127.0.0.1:3001");
    const listener: unknown = deps.on.mock.calls[0]?.[1];
    expect(typeof listener).toBe("function");
    expect(() => (listener as () => void)()).toThrow("exit:1");
    expect(errors).toHaveBeenCalledWith(
      JSON.stringify({ code: "SERVER_START_FAILED", process: "api", categories: ["network"], variables: [] }),
    );
  });
  it("starts the worker only after configuration validation", async () => {
    await import("../../../apps/worker/src/main");
    expect(deps.worker).toHaveBeenCalledWith(process.env);
    expect(output).toHaveBeenCalledWith("ReLiS worker started");
  });
  it.each(["api", "worker"] as const)("rejects invalid %s configuration before startup", async (target) => {
    deps[target].mockImplementation(() => {
      throw new ConfigValidationError(target, [{ variable: "NODE_ENV", category: "runtime" }]);
    });
    const run = target === "api" ? import("../../../apps/api/src/main") : import("../../../apps/worker/src/main");
    await expect(run).rejects.toThrow("exit:1");
    expect(deps.serve).not.toHaveBeenCalled();
    expect(output).not.toHaveBeenCalled();
  });
  it.each(["api", "worker"] as const)("propagates an unexpected %s initialization failure", async (target) => {
    deps[target].mockImplementation(() => {
      throw new Error("synthetic startup failure");
    });
    const run = target === "api" ? import("../../../apps/api/src/main") : import("../../../apps/worker/src/main");
    await expect(run).rejects.toThrow("synthetic startup failure");
    expect(deps.serve).not.toHaveBeenCalled();
  });
});
