import { beforeEach, describe, expect, it, vi } from "vitest";
import type { SpawnResult } from "../../../packages/test-utils/src/process";

const run = vi.hoisted(() => vi.fn());
vi.mock("../../../packages/test-utils/src/process", () => ({ runToCompletion: run }));
import {
  isGitRepository,
  listIgnoredPaths,
  listTrackedFiles,
  listTrackedFilesMatchingIgnoreRules,
  listWorkingTreeEntries,
} from "../../../packages/test-utils/src/git";

const result = (stdout = "", exitCode = 0, stderr = ""): SpawnResult => ({ stdout, exitCode, stderr, signal: null });
beforeEach(() => {
  run.mockReset().mockResolvedValue(result());
});

describe("read-only Git boundary handling (injected command execution)", () => {
  it("requires both successful execution and the affirmative repository response", async () => {
    run
      .mockResolvedValueOnce(result("true\n"))
      .mockResolvedValueOnce(result("false\n"))
      .mockResolvedValueOnce(result("true", 1))
      .mockRejectedValueOnce(new Error("git unavailable"));
    expect(await isGitRepository("/fixture")).toBe(true);
    expect(await isGitRepository("/fixture")).toBe(false);
    expect(await isGitRepository("/fixture")).toBe(false);
    expect(await isGitRepository("/fixture")).toBe(false);
  });

  it.each([listTrackedFiles, listTrackedFilesMatchingIgnoreRules, listWorkingTreeEntries])(
    "does not mistake a failed inventory for an empty working tree",
    async (query) => {
      run.mockResolvedValue(result("", 1, "repository access denied"));
      await expect(query("/fixture")).rejects.toThrow("repository access denied");
    },
  );

  it("parses NUL-delimited paths and untracked entries without writing to the index", async () => {
    run.mockResolvedValueOnce(result("src/a.ts\0src/with space.ts\0")).mockResolvedValueOnce(result("?? new.ts\0"));
    expect(await listTrackedFiles("/fixture")).toEqual(["src/a.ts", "src/with space.ts"]);
    expect(await listWorkingTreeEntries("/fixture")).toEqual([{ status: "??", path: "new.ts" }]);
    expect(run.mock.calls.map((call) => call[1][0])).toEqual(["ls-files", "status"]);
  });

  it("evaluates every path across bounded argument chunks and accepts a no-match exit", async () => {
    const paths = Array.from({ length: 41 }, (_, index) => `fixture/${index}.tmp`);
    run.mockResolvedValueOnce(result(`${paths[0]}\n\n${paths[39]}\n`)).mockResolvedValueOnce(result("", 1));
    expect(await listIgnoredPaths("/fixture", paths)).toEqual([paths[0], paths[39]]);
    expect(run).toHaveBeenCalledTimes(2);
    expect(run.mock.calls.flatMap((call) => call[1].slice(2))).toEqual(paths);
    expect(run.mock.calls.every((call) => call[1][0] === "check-ignore" && call[1][1] === "--no-index")).toBe(true);
  });

  it("rejects ambiguous quoted paths before any invocation and propagates actual check failures", async () => {
    await expect(listIgnoredPaths("/fixture", ["line\nbreak"])).rejects.toThrow("paths Git would quote");
    expect(run).not.toHaveBeenCalled();
    run.mockResolvedValue(result("", 128, "invalid repository"));
    await expect(listIgnoredPaths("/fixture", ["safe.tmp"])).rejects.toThrow("invalid repository");
  });
});
