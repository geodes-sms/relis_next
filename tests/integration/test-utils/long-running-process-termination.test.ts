import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { spawnLongRunning, type LongRunningProcess } from "@relis/test-utils";

const fixtures = path.resolve(import.meta.dirname, "../../fixtures");
const running: LongRunningProcess[] = [];
const ownedPids: number[] = [];

function alive(pid: number) {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

function pidFrom(output: string, label: string) {
  const pid = new RegExp(`${label}:(\\d+)`).exec(output)?.[1];
  if (!pid) throw new Error(`Fixture did not report ${label}`);
  const parsed = Number(pid);
  ownedPids.push(parsed);
  return parsed;
}

async function gone(pid: number) {
  const deadline = Date.now() + 5000;
  while (alive(pid) && Date.now() < deadline) await new Promise((resolve) => setTimeout(resolve, 50));
  return !alive(pid);
}

afterEach(async () => {
  const results = await Promise.allSettled(running.splice(0).map((process) => process.stop()));
  for (const pid of ownedPids.splice(0)) {
    if (!alive(pid)) continue;
    try {
      process.kill(pid, "SIGKILL");
    } catch {
      /* already exited */
    }
  }
  const failed = results.find((result) => result.status === "rejected");
  if (failed?.status === "rejected") throw failed.reason;
});

describe(`long-running process tree cleanup on ${process.platform}`, () => {
  it("closes a wrapper and grandchild before stop resolves, preserving an unrelated process", async () => {
    const bystander = spawnLongRunning(process.execPath, [
      path.join(fixtures, "runtime-config/harmless-long-runner.mjs"),
    ]);
    running.push(bystander);
    await bystander.waitForOutput((text) => /PID:\d+/.test(text));
    const bystanderPid = pidFrom(bystander.stdout(), "PID");

    const wrapper = spawnLongRunning(process.execPath, [path.join(fixtures, "runtime-config/harmless-wrapper.mjs")]);
    running.push(wrapper);
    await wrapper.waitForOutput((text) => /WRAPPER_READY:\d+/.test(text) && /\nPID:\d+/.test(text));
    const spawnedPid = wrapper.child.pid;
    if (spawnedPid === undefined) throw new Error("Wrapper did not expose its spawned PID");
    ownedPids.push(spawnedPid);
    const wrapperPid = pidFrom(wrapper.stdout(), "WRAPPER_PID");
    const grandchildPid = pidFrom(wrapper.stdout(), "CHILD_PID");
    expect(alive(wrapperPid)).toBe(true);
    expect(alive(grandchildPid)).toBe(true);

    let streamsClosed = false;
    wrapper.child.once("close", () => {
      streamsClosed = true;
    });
    await Promise.all([wrapper.stop(), wrapper.stop()]);
    expect(streamsClosed).toBe(true);
    expect(alive(spawnedPid)).toBe(false);
    // The shell's descendants can remain visible briefly while the OS
    // reaps them, even after they exit and close their inherited pipes.
    expect(await gone(wrapperPid)).toBe(true);
    expect(await gone(grandchildPid)).toBe(true);
    expect(alive(bystanderPid)).toBe(true);
  });

  it("allows repeated stop calls after normal completion", async () => {
    // Also prove the fixture forwards its first passthrough argument:
    // dropping --exit-after would leave its child running indefinitely.
    const child = spawnLongRunning(process.execPath, [
      path.join(fixtures, "runtime-config/harmless-wrapper.mjs"),
      "--exit-after",
      "0",
    ]);
    running.push(child);
    await new Promise((resolve) => child.child.once("close", resolve));
    await child.stop();
    await child.stop();
    expect(child.child.exitCode).toBe(0);
    expect(child.stdout()).toMatch(/^PID:\d+/m);
  });
});
