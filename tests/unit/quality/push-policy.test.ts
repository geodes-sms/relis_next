import { execFileSync, spawnSync } from "node:child_process";
import { chmod, copyFile, mkdir, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

// Real pushes reach an exclusively owned bare fixture on disk, never GitHub or the user's repositories.
let fixtureRoot: string;
let repository: string;
let remote: string;
let initialMain: string;
function git(...args: string[]) {
  return execFileSync("git", args, { cwd: repository, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
}
function push(...args: string[]) {
  return spawnSync("git", ["push", "origin", ...args], { cwd: repository, encoding: "utf8" });
}
beforeEach(async () => {
  fixtureRoot = await mkdtemp(path.join(tmpdir(), "relis-push-policy-"));
  repository = path.join(fixtureRoot, "work");
  remote = path.join(fixtureRoot, "remote.git");
  await mkdir(repository);
  git("init", "--initial-branch=main");
  git("config", "user.name", "ReLiS fixture");
  git("config", "user.email", "fixture@example.invalid");
  git("config", "commit.gpgsign", "false");
  git("config", "core.hooksPath", ".githooks");
  git("commit", "--allow-empty", "-m", "Fixture baseline");
  initialMain = git("rev-parse", "HEAD");
  git("clone", "--bare", repository, remote);
  git("remote", "add", "origin", remote);
  git("update-ref", "refs/remotes/origin/main", initialMain);
  git("symbolic-ref", "refs/remotes/origin/HEAD", "refs/remotes/origin/main");
  await mkdir(path.join(repository, ".githooks"));
  await copyFile(
    fileURLToPath(new URL("../../../.githooks/pre-push", import.meta.url)),
    path.join(repository, ".githooks/pre-push"),
  );
  await chmod(path.join(repository, ".githooks/pre-push"), 0o755);
  git("switch", "-c", "codex/fixture");
  git("commit", "--allow-empty", "-m", "Fixture change");
});
afterEach(async () => {
  // mkdtemp created this exclusive absolute fixture root; no user checkout or remote is removed.
  if (fixtureRoot) await rm(fixtureRoot, { recursive: true, force: true });
});

describe("feature-branch push guard with actual local Git transport", () => {
  it("allows a feature branch and leaves remote main unchanged", () => {
    expect(push("HEAD:refs/heads/codex/fixture").status).toBe(0);
    expect(git("--git-dir", remote, "rev-parse", "refs/heads/codex/fixture")).toBe(git("rev-parse", "HEAD"));
    expect(git("--git-dir", remote, "rev-parse", "refs/heads/main")).toBe(initialMain);
  });

  it.each(["HEAD:main", "HEAD:refs/heads/main", "+HEAD:main", ":main", "HEAD:master", "HEAD:refs/tags/v1"])(
    "rejects a forbidden destination even from a feature branch: %s",
    (refspec) => {
      const result = push(refspec);
      expect(result.status).not.toBe(0);
      expect(result.stderr).toContain("Push rejected:");
      expect(git("--git-dir", remote, "rev-parse", "refs/heads/main")).toBe(initialMain);
    },
  );

  it("rejects every ref in a mixed push before any feature ref is published", () => {
    expect(push("HEAD:refs/heads/codex/mixed", "HEAD:main").status).not.toBe(0);
    expect(git("--git-dir", remote, "for-each-ref", "--format=%(refname)", "refs/heads/codex/mixed")).toBe("");
  });

  it("rejects a push from main even when its destination is a feature branch", () => {
    git("switch", "main");
    const result = push("HEAD:refs/heads/codex/from-main");
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain("switch to a feature branch");
  });

  it("rejects detached HEAD", () => {
    git("switch", "--detach");
    const result = push("HEAD:refs/heads/codex/detached");
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain("not detached HEAD");
  });

  it("protects a configured default branch with a different name", () => {
    git("symbolic-ref", "refs/remotes/origin/HEAD", "refs/remotes/origin/release");
    expect(push("HEAD:release").status).not.toBe(0);
    git("switch", "-c", "release");
    expect(push("HEAD:refs/heads/codex/from-release").status).not.toBe(0);
  });

  it("allows an ordinary branch whose name merely contains main", () => {
    expect(push("HEAD:refs/heads/maintain-docs").status).toBe(0);
  });
});
