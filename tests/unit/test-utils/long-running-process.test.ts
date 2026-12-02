import { EventEmitter } from "node:events";
import { PassThrough } from "node:stream";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const commands = vi.hoisted(() => ({ spawn: vi.fn(), execFileSync: vi.fn() }));
vi.mock("node:child_process", () => commands);
import { spawnLongRunning } from "../../../packages/test-utils/src/process";

class FixtureChild extends EventEmitter {
  pid = 12345678;
  exitCode: number | null = null;
  signalCode: NodeJS.Signals | null = null;
  stdout = new PassThrough();
  stderr = new PassThrough();
}

let child: FixtureChild;
let restoreKill: () => void;
beforeEach(() => {
  vi.useFakeTimers();
  commands.spawn.mockReset();
  commands.execFileSync.mockReset();
  child = new FixtureChild();
  commands.spawn.mockReturnValue(child);
  const kill = vi.spyOn(process, "kill").mockReturnValue(true);
  restoreKill = () => kill.mockRestore();
});
afterEach(() => {
  restoreKill();
  child.stdout.destroy();
  child.stderr.destroy();
  vi.useRealTimers();
});

describe("long-running process lifecycle (simulated child boundary)", () => {
  it("waits for closed streams after exit and shares one cleanup operation between stop calls", async () => {
    const running = spawnLongRunning("node", ["fixture.mjs"]);
    const first = running.stop();
    expect(running.stop()).toBe(first);
    let finished = false;
    const completion = first.then(() => {
      finished = true;
    });

    child.exitCode = 0;
    child.emit("exit", 0);
    await Promise.resolve();
    expect(finished).toBe(false);
    child.emit("close", 0);
    await completion;
    expect(finished).toBe(true);
    expect(
      process.platform === "win32"
        ? commands.execFileSync.mock.calls.length
        : vi.mocked(process.kill).mock.calls.length,
    ).toBe(1);
  });

  it("still cleans up when the direct child has exited but its descendant holds the streams", async () => {
    const running = spawnLongRunning("node", ["fixture.mjs"]);
    child.exitCode = 0;
    child.emit("exit", 0);
    const stopped = running.stop();
    if (process.platform === "win32")
      expect(commands.execFileSync).toHaveBeenCalledWith("taskkill", ["/pid", String(child.pid), "/T", "/F"], {
        stdio: "ignore",
      });
    else expect(process.kill).toHaveBeenCalledWith(-child.pid, "SIGKILL");
    child.emit("close", 0);
    await stopped;
  });

  it("rejects bounded cleanup when termination cannot be confirmed", async () => {
    const running = spawnLongRunning("node", ["fixture.mjs"]);
    const assertion = expect(running.stop()).rejects.toThrow("termination was not confirmed within 5000ms");
    await vi.advanceTimersByTimeAsync(5000);
    await assertion;
  });

  it("stops an already closed process without sending another signal", async () => {
    const running = spawnLongRunning("node", ["fixture.mjs"]);
    child.exitCode = 0;
    child.emit("close", 0);
    await running.stop();
    expect(commands.execFileSync).not.toHaveBeenCalled();
    expect(process.kill).not.toHaveBeenCalled();
  });

  it("preserves output and recognizes an observable readiness message", async () => {
    const running = spawnLongRunning("node", ["fixture.mjs"]);
    child.stdout.write("ready");
    child.stderr.write("diagnostic");
    await running.waitForOutput((text) => text.includes("ready"));
    expect(running.stdout()).toBe("ready");
    expect(running.stderr()).toBe("diagnostic");
  });

  it("reports spawn failures and signal exits before accepting stale readiness output", async () => {
    const running = spawnLongRunning("node", ["fixture.mjs"]);
    child.stdout.write("ready");
    child.emit("error", new Error("fixture spawn failure"));
    await expect(running.waitForOutput(() => true)).rejects.toThrow("fixture spawn failure");
    const other = new FixtureChild();
    commands.spawn.mockReturnValue(other);
    const signalled = spawnLongRunning("node", ["fixture.mjs"]);
    other.signalCode = "SIGTERM";
    await expect(signalled.waitForOutput(() => true)).rejects.toThrow("SIGTERM");
    other.stdout.destroy();
    other.stderr.destroy();
  });

  it("reports a readiness timeout with captured diagnostics", async () => {
    const running = spawnLongRunning("node", ["fixture.mjs"]);
    child.stderr.write("still starting");
    const assertion = expect(running.waitForOutput(() => false, 200)).rejects.toThrow("stderr=still starting");
    await vi.advanceTimersByTimeAsync(200);
    await assertion;
  });
});
