import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { SpawnResult } from "../../../packages/test-utils/src/process";

const deps = vi.hoisted(() => ({ run: vi.fn(), exec: vi.fn() }));
vi.mock("../../../packages/test-utils/src/process", () => ({ runToCompletion: deps.run }));
vi.mock("node:child_process", () => ({ execFileSync: deps.exec }));
import {
  cleanupComposeProject,
  composePort,
  getContainerHostPortBindings,
  getContainerStatus,
  inspectVolume,
  isDockerAvailable,
  isDockerAvailableSync,
  listAllVolumeNames,
  listVolumeNamesByComposeProject,
  removeContainersKeepingVolumesOrThrow,
  resolveComposePersistence,
  resolveComposePublishedPorts,
  waitForExitCode,
  waitForHealthy,
} from "../../../packages/test-utils/src/docker-compose";

const project = { projectName: "owned-fixture", composeFile: "/fixture/compose.yml", cwd: "/fixture" };
const result = (stdout = "", exitCode = 0, stderr = ""): SpawnResult => ({ stdout, exitCode, stderr, signal: null });
beforeEach(() => {
  deps.run.mockReset().mockResolvedValue(result());
  deps.exec.mockReset();
});
afterEach(() => {
  vi.useRealTimers();
});

describe("Docker command boundary failures (injected CLI; no real Docker operations)", () => {
  it("reports unavailability for nonzero commands and spawn failures", async () => {
    deps.run.mockResolvedValueOnce(result("", 1)).mockRejectedValueOnce(new Error("missing command"));
    expect(await isDockerAvailable()).toBe(false);
    expect(await isDockerAvailable()).toBe(false);
    expect(isDockerAvailableSync()).toBe(true);
    deps.exec.mockImplementationOnce(() => {
      throw new Error("daemon unavailable");
    });
    expect(isDockerAvailableSync()).toBe(false);
  });

  it("refuses to claim cleanup success when either removal command fails", async () => {
    deps.run.mockResolvedValue(result("", 7, "permission denied"));
    await expect(cleanupComposeProject(project, { env: { FIXTURE: "owned" } })).rejects.toThrow(
      /cleanup did NOT complete/,
    );
    await expect(removeContainersKeepingVolumesOrThrow(project)).rejects.toThrow(/permission denied/);
    for (const call of deps.run.mock.calls) expect(call[1]).toEqual(expect.arrayContaining(["-p", "owned-fixture"]));
  });

  it("rejects an unpublished port rather than inventing a usable address", async () => {
    deps.run.mockResolvedValue(result("", 1, "no published port"));
    await expect(composePort(project, "api", 3001)).rejects.toThrow("Could not determine the published port");
  });

  it.each([getContainerStatus, getContainerHostPortBindings])(
    "rejects a missing container before inspection",
    async (query) => {
      await expect(query(project, "api")).rejects.toThrow("No container found");
      expect(deps.run).toHaveBeenCalledTimes(1);
    },
  );

  it("rejects failed port inspection and preserves its diagnostic", async () => {
    deps.run.mockResolvedValueOnce(result("container-id")).mockResolvedValueOnce(result("", 1, "inspect denied"));
    await expect(getContainerHostPortBindings(project, "api")).rejects.toThrow("inspect denied");
  });

  it.each(["", "null"])("treats absent port bindings as no host exposure: %j", async (output) => {
    deps.run.mockResolvedValueOnce(result("container-id")).mockResolvedValueOnce(result(output));
    expect(await getContainerHostPortBindings(project, "api")).toEqual({});
  });

  it("retains explicit bindings and Docker's null per-port entries", async () => {
    deps.run
      .mockResolvedValueOnce(result("container-id"))
      .mockResolvedValueOnce(
        result(JSON.stringify({ "80/tcp": [{ HostIp: "0.0.0.0", HostPort: "8080" }], "443/tcp": null })),
      );
    expect(await getContainerHostPortBindings(project, "proxy")).toEqual({
      "80/tcp": [{ hostIp: "0.0.0.0", hostPort: "8080" }],
      "443/tcp": null,
    });
  });

  it.each([listAllVolumeNames, () => listVolumeNamesByComposeProject(project)])(
    "does not report an empty volume inventory on failure",
    async (query) => {
      deps.run.mockResolvedValue(result("", 1, "daemon denied"));
      await expect(query()).rejects.toThrow("daemon denied");
    },
  );

  it("distinguishes absent volumes, failed inspection, and malformed successful output", async () => {
    deps.run.mockResolvedValueOnce(result("", 1, "no such volume: owned"));
    expect(await inspectVolume("owned")).toBeUndefined();
    deps.run.mockResolvedValueOnce(result("", 1, "permission denied"));
    await expect(inspectVolume("owned")).rejects.toThrow("refusing to treat this as absence");
    deps.run.mockResolvedValueOnce(result("malformed JSON"));
    await expect(inspectVolume("owned")).rejects.toThrow("could not be parsed as JSON");
    deps.run.mockResolvedValueOnce(result(JSON.stringify({ Name: "owned", Driver: "local", Labels: null })));
    expect(await inspectVolume("owned")).toMatchObject({ name: "owned", labels: {}, composeProject: undefined });
  });

  it.each([resolveComposePersistence, resolveComposePublishedPorts])(
    "fails closed when Compose configuration cannot be resolved",
    async (resolve) => {
      deps.run.mockResolvedValue(result("", 1, "invalid compose"));
      await expect(resolve(project, {})).rejects.toThrow("invalid compose");
    },
  );

  it("resolves default volume names, external ownership and credential-free database targets", async () => {
    deps.run.mockResolvedValue(
      result(
        JSON.stringify({
          volumes: { data: null, shared: { external: true } },
          services: {
            api: {
              volumes: [{ type: "bind" }],
              environment: {
                CONTROL_DATABASE_URL: "postgresql://user:secret@localhost:5432/control",
                OTHER: "value",
                EMPTY_DATABASE_URL: "",
                NULL_DATABASE_URL: null,
              },
            },
            worker: {},
          },
        }),
      ),
    );
    expect(await resolveComposePersistence(project, {})).toEqual({
      projectName: "owned-fixture",
      volumeNames: { data: "owned-fixture_data", shared: "owned-fixture_shared" },
      externalVolumes: ["shared"],
      bindMounts: { api: [{ source: "", target: "", readOnly: false }] },
      databaseTargets: { api: { CONTROL_DATABASE_URL: { host: "localhost", port: "5432", database: "control" } } },
    });
  });

  it("handles empty configuration and partial port entries without fabricating host bindings", async () => {
    deps.run
      .mockResolvedValueOnce(result("{}"))
      .mockResolvedValueOnce(result(JSON.stringify({ services: { api: {}, proxy: { ports: [{}] } } })));
    expect(await resolveComposePersistence(project, {})).toEqual({
      projectName: "owned-fixture",
      volumeNames: {},
      externalVolumes: [],
      bindMounts: {},
      databaseTargets: {},
    });
    expect(await resolveComposePublishedPorts(project, {})).toEqual({
      api: [],
      proxy: [{ target: 0, published: undefined, hostIp: undefined, protocol: undefined }],
    });
  });

  it("waits through absent and running containers before returning the actual failed exit code", async () => {
    vi.useFakeTimers();
    deps.run
      .mockResolvedValueOnce(result())
      .mockResolvedValueOnce(result("container-id"))
      .mockResolvedValueOnce(result("running|0"))
      .mockResolvedValueOnce(result("container-id"))
      .mockResolvedValueOnce(result("exited|7"));
    const completion = waitForExitCode(project, "migration", { timeoutMs: 4000, env: { FIXTURE: "owned" } });
    await vi.advanceTimersByTimeAsync(2000);
    expect(await completion).toBe(7);
    expect(deps.run.mock.calls[0][2].env.FIXTURE).toBe("owned");
  });

  it("reports bounded readiness and exit timeouts instead of assuming success", async () => {
    await expect(waitForExitCode(project, "migration", 0)).rejects.toThrow("Timed out after 0ms");
    await expect(waitForHealthy(project, "postgres", { timeoutMs: 0 })).rejects.toThrow("Timed out after 0ms");
    deps.run.mockResolvedValueOnce(result("postgres (unhealthy)"));
    await expect(waitForHealthy(project, "postgres")).rejects.toThrow("reported unhealthy");
  });
});
