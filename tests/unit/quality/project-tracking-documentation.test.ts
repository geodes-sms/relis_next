import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import { analyze, report } from "../../../tooling/tracking/model.mjs";
import { desiredStatus } from "../../../tooling/tracking/project.mjs";
import { documentation, generatedMarker } from "../../../tooling/tracking/documentation.mjs";
import { publishDocumentation, validateDocumentation } from "../../../tooling/tracking/publish-docs.mjs";
import { localLinks } from "../../../tooling/scripts/check-docs.mjs";

const repository = "example/relis";
const now = "2026-12-03T12:00:00Z";
const issue = (number: number, overrides = {}) => ({
  id: `issue-${number}`,
  number,
  title: `Task ${number}`,
  url: `https://github.com/${repository}/issues/${number}`,
  state: "OPEN",
  reason: null,
  parent: null,
  blockers: [] as number[],
  labels: [] as string[],
  assignees: [] as string[],
  milestone: 1,
  body: "",
  createdAt: now,
  updatedAt: now,
  closedAt: null,
  ...overrides,
});
const roles = { lead: "professor", reviewers: ["reviewer"] };
function result(issues = [issue(1), issue(2, { parent: 1 })], instant = now) {
  return {
    analysis: analyze({ repository, issues, pulls: [] }, { now: instant, milestone: 1 }),
    projectUrl: "https://github.com/orgs/example/projects/7",
    hubUrl: `https://github.com/${repository}/issues/341`,
    verification: { public: true, views: 5 },
    unsized: 1,
    unprioritized: 1,
    invalidReady: [] as number[],
  };
}

describe("documentation derived from the native tracking model", () => {
  it("renders a navigable index, shared progress, clickable nodes and distinct relationships", () => {
    const files = documentation(result([issue(1), issue(2, { parent: 1, blockers: [3] }), issue(3)]), roles);
    expect(files["features/index.md"]).toContain("[Diagram](issue-1.md)");
    expect(files["features/issue-1.md"]).toContain('click i2 "https://github.com/example/relis/issues/2"');
    expect(files["features/issue-1.md"]).toContain("i1 -. contains .-> i2");
    expect(files["features/issue-1.md"]).toContain("i3 -->|blocks| i2");
    expect(files["progress.md"]).toContain("| Baseline open leaf issues | 2 |");
    expect(files["progress.md"]).toContain("Open baseline leaves without a size: 1");
    expect(files["README.md"]).toContain("Dependency eligibility does not authorize Ready");
    for (const [name, content] of Object.entries(files)) {
      expect(content.startsWith(`${generatedMarker}\n`)).toBe(true);
      for (const link of localLinks(content))
        expect(files).toHaveProperty(path.posix.normalize(path.posix.join(path.posix.dirname(name), link)));
    }
  });
  it("is byte-for-byte stable across API ordering and generation timestamps", () => {
    const issues = [issue(1), issue(2, { parent: 1 }), issue(3)];
    expect(documentation({ ...result(issues), invalidReady: [3, 2] }, roles)).toEqual(
      documentation({ ...result([...issues].reverse(), "2026-12-03T12:29:00Z"), invalidReady: [2, 3] }, roles),
    );
    expect(documentation(result(), roles)["progress.md"]).not.toContain(now);
  });
  it("links progress to one global diagram while retaining diagrams in issue reports", () => {
    const data = result([issue(1), issue(2, { parent: 1, blockers: [3] }), issue(3)]);
    const files = documentation(data, roles);
    expect(files["progress.md"]).toContain("[Global graph](dependencies.md)");
    expect(files["progress.md"]).not.toContain("```mermaid");
    expect(files["dependencies.md"]).toContain("```mermaid");
    expect(files["dependencies.md"]).toContain("i3 -->|blocks| i1");
    expect(files["dependencies.md"]).toContain('click i1 "https://github.com/example/relis/issues/1"');
    const issueReport = report(data.analysis, { ...roles, projectUrl: data.projectUrl, planning: data });
    expect(issueReport).toContain("```mermaid");
    expect(issueReport).toContain("i3 -->|blocks| i1");
    for (const content of [files["progress.md"], issueReport]) {
      expect(content).toContain("| Baseline open leaf issues | 2 |");
      expect(content).toContain("Open baseline leaves without a size: 1");
      expect(content).toContain("These are candidates for human prioritization, not authorization");
    }
  });
  it("orders equal-age review entries consistently across API response ordering", () => {
    const pulls = [21, 20].map((number) => ({
      id: `pull-${number}`,
      number,
      url: `https://github.com/${repository}/pull/${number}`,
      state: "OPEN",
      draft: false,
      closing: [],
      createdAt: now,
    }));
    const base = result();
    const forward = analyze({ repository, issues: base.analysis.rows, pulls }, { now, milestone: 1 });
    const reverse = analyze(
      { repository, issues: base.analysis.rows, pulls: [...pulls].reverse() },
      { now, milestone: 1 },
    );
    expect(documentation({ ...base, analysis: forward }, roles)).toEqual(
      documentation({ ...base, analysis: reverse }, roles),
    );
  });
  it("includes a new native child without silently enlarging the V1 denominator", () => {
    const data = result([issue(1), issue(2, { parent: 1 }), issue(3, { parent: 1, milestone: null })]);
    const files = documentation(data, roles);
    expect(files["features/issue-1.md"]).toContain("i1 -. contains .-> i3");
    expect(files["progress.md"]).toContain("| Baseline open leaf issues | 1 |");
    expect(files["progress.md"]).toContain("| Open issues outside the baseline | 1 |");
    expect(desiredStatus(data.analysis.rows.find((row) => row.number === 3)!, "Backlog")).toBe("Backlog");
  });
  it("reflects completion and reopening in node colors, progress and inherited eligibility", () => {
    const source = [issue(1), issue(2, { parent: 1, blockers: [3] }), issue(3)];
    expect(documentation(result(source), roles)["features/issue-1.md"]).toContain('i2["#2 Task 2"]:::blocked');
    const done = result([source[0]!, source[1]!, issue(3, { state: "CLOSED", reason: "COMPLETED" })]);
    expect(documentation(done, roles)["features/issue-1.md"]).toContain('i3["#3 Task 3"]:::completed');
    expect(documentation(done, roles)["progress.md"]).toContain("| Baseline leaf issues closed as completed | 1 |");
    expect(done.analysis.candidates.map((row) => row.number)).toContain(2);
    const reopened = result(source);
    expect(reopened.analysis.candidates.map((row) => row.number)).not.toContain(2);
    expect(documentation(reopened, roles)["progress.md"]).toContain("| Baseline leaf issues closed as completed | 0 |");
  });
  it("reflects blocking-edge addition and removal without promoting human Ready", () => {
    const source = [issue(1), issue(2, { parent: 1 }), issue(3)];
    const free = documentation(result(source), roles);
    const blocked = result([source[0]!, issue(2, { parent: 1, blockers: [3] }), source[2]!]);
    expect(documentation(blocked, roles)["dependencies.md"]).toContain("i3 -->|blocks| i1");
    expect(free["dependencies.md"]).not.toContain("i3 -->|blocks| i1");
    expect(documentation(result(source), roles)).toEqual(free);
    expect(desiredStatus(blocked.analysis.rows[1]!, "Ready")).toBe("Ready");
  });
  it("reparents sub-issues, removes stale feature pages and reflects title edits safely", () => {
    const original = documentation(
      result([issue(1), issue(2), issue(3, { parent: 1 }), issue(4, { parent: 2 })]),
      roles,
    );
    const changed = documentation(
      result([
        issue(1, { title: "New | title [link] <tag>" }),
        issue(2),
        issue(3, { parent: 1 }),
        issue(4, { parent: 1 }),
      ]),
      roles,
    );
    expect(original["features/issue-2.md"]).toBeDefined();
    expect(changed["features/issue-2.md"]).toBeUndefined();
    expect(changed["features/issue-1.md"]).toContain("i1 -. contains .-> i4");
    expect(changed["features/issue-1.md"]).toContain("&lt;tag&gt;");
    expect(changed["features/index.md"]).toContain("New \\| title \\[link\\] \\<tag\\>");
  });
  it("refuses incomplete verification and invalid graphs rather than publishing partial success", () => {
    expect(() => documentation({ ...result(), verification: { public: false, views: 5 } }, roles)).toThrow("verified");
    expect(() => result([issue(1, { blockers: [99] })])).toThrow("Missing prerequisite");
    expect(() => result([issue(1, { parent: 2 }), issue(2, { parent: 1 })])).toThrow("Parent cycle");
  });
});

const hash = (content: string) => createHash("sha1").update(content).digest("hex");
const gitBlob = (content: string) => hash(`blob ${Buffer.byteLength(content)}\0${content}`);
type TreeEntry = { path: string; mode: string; type: string; sha: string };
type Operation = { method?: string; body?: Record<string, unknown> };

/** In-memory Git Data API contract. Real token publication is checked separately in Actions. */
function gitRepository() {
  const trees = new Map<string, TreeEntry[]>();
  const commits = new Map<string, { tree: { sha: string }; parents: string[] }>();
  const blobs = new Map<string, string>();
  let head: string | null = null;
  let defaultBranch = "main";
  let failAt = "";
  let serial = 0;
  const client = {
    request: vi.fn(async (url: string, options: Operation = {}): Promise<unknown> => {
      if (url === failAt) throw Object.assign(new Error("Injected API failure"), { status: 503 });
      const route = url.replace(`/repos/${repository}`, "");
      if (!route) return { full_name: repository, default_branch: defaultBranch };
      if (route === "/git/ref/heads/generated-docs") {
        if (!head) throw Object.assign(new Error("Missing ref"), { status: 404 });
        return { ref: "refs/heads/generated-docs", object: { sha: head } };
      }
      if (route.startsWith("/git/commits/")) return commits.get(route.slice(13));
      if (route.startsWith("/git/trees/")) return { tree: trees.get(route.slice(11).split("?")[0]!), truncated: false };
      if (route.startsWith("/git/blobs/"))
        return { encoding: "base64", content: Buffer.from(blobs.get(route.slice(11))!).toString("base64") };
      if (route === "/git/trees" && options.method === "POST") {
        const entries = (options.body?.tree as { path: string; mode: string; type: string; content: string }[]).map(
          (entry) => {
            const sha = gitBlob(entry.content);
            blobs.set(sha, entry.content);
            return { path: entry.path, mode: entry.mode, type: entry.type, sha };
          },
        );
        const sha = hash(JSON.stringify(entries));
        trees.set(sha, entries);
        return { sha };
      }
      if (route === "/git/commits" && options.method === "POST") {
        const sha = hash(String(++serial));
        commits.set(sha, { tree: { sha: options.body?.tree as string }, parents: options.body?.parents as string[] });
        return { sha };
      }
      if (route === "/git/refs" && options.method === "POST") {
        if (head || options.body?.ref !== "refs/heads/generated-docs")
          throw new Error("Ref already exists or wrong target");
        head = options.body.sha as string;
        return {};
      }
      if (route === "/git/refs/heads/generated-docs" && options.method === "PATCH") {
        const next = options.body?.sha as string;
        if (options.body?.force !== false || !commits.get(next)?.parents.includes(head!))
          throw new Error("Non-fast-forward publication");
        head = next;
        return {};
      }
      throw new Error(`Unexpected Git operation ${options.method ?? "GET"} ${route}`);
    }),
  };
  return {
    client,
    commits,
    trees,
    blobs,
    get head() {
      return head;
    },
    setDefault: (value: string) => {
      defaultBranch = value;
    },
    fail: (value: string) => {
      failAt = value;
    },
    currentFiles: () => trees.get(commits.get(head!)!.tree.sha)!,
  };
}

describe("isolated, atomic generated-docs publication", () => {
  it("keeps the PR relay permission-free and publishes only its own trusted reconciliation artifact", () => {
    const source = (name: string) =>
      readFileSync(new URL(`../../../.github/workflows/${name}`, import.meta.url), "utf8")
        .split("\n")
        .filter((line) => !line.trimStart().startsWith("#"))
        .join("\n");
    const relay = source("project-tracking-events.yml");
    const workflow = source("project-tracking.yml");
    expect(relay).toContain("permissions: {}");
    expect(relay).not.toMatch(/uses:|secrets\.|github\.token|checkout|artifact/);
    expect(workflow).toContain("workflow_run:");
    expect(workflow).not.toContain("pull_request_target:");
    expect(workflow).not.toMatch(/github\.event\.workflow_run\.(head_sha|artifacts_url)/);
    const publisher = workflow.slice(workflow.indexOf("  publish-documentation:"));
    expect(publisher).toContain("contents: write");
    expect(publisher).toContain("needs.reconcile.outputs.source");
    expect(publisher).toContain("needs.reconcile.outputs.artifact");
    expect(publisher).not.toContain("secrets.");
  });
  it("creates a documentation-only root, skips unchanged content and removes stale pages atomically", async () => {
    const remote = gitRepository();
    const first = documentation(result([issue(1), issue(2), issue(3, { parent: 1 }), issue(4, { parent: 2 })]), roles);
    const published = await publishDocumentation(remote.client, repository, first);
    expect(published.changed).toBe(true);
    expect(remote.commits.get(remote.head!)?.parents).toEqual([]);
    expect(remote.currentFiles().map((entry) => entry.path)).toContain("features/issue-2.md");
    remote.client.request.mockClear();
    expect(await publishDocumentation(remote.client, repository, { ...first })).toMatchObject({
      changed: false,
      commit: published.commit,
    });
    expect(remote.client.request.mock.calls.every(([, options]) => !options?.method)).toBe(true);
    const changed = documentation(
      result([issue(1), issue(2), issue(3, { parent: 1 }), issue(4, { parent: 1 })]),
      roles,
    );
    await publishDocumentation(remote.client, repository, changed);
    expect(remote.currentFiles().map((entry) => entry.path)).not.toContain("features/issue-2.md");
    expect(remote.commits.get(remote.head!)?.parents).toEqual([published.commit]);
    expect(remote.client.request.mock.calls.filter(([, options]) => options?.method === "PATCH")).toEqual([
      [
        `/repos/${repository}/git/refs/heads/generated-docs`,
        { method: "PATCH", body: { sha: remote.head, force: false } },
      ],
    ]);
  });
  it.each(["../README.md", ".github/workflows/injected.yml", "apps/web/src/main.ts", "features/issue-0.md"])(
    "rejects unsafe paths before any API access (%s)",
    async (name) => {
      const remote = gitRepository();
      await expect(
        publishDocumentation(remote.client, repository, {
          ...documentation(result(), roles),
          [name]: `${generatedMarker}\n`,
        }),
      ).rejects.toThrow("Invalid generated");
      expect(remote.client.request).not.toHaveBeenCalled();
    },
  );
  it("rejects missing, unmarked and oversized bundles", () => {
    expect(() => validateDocumentation({})).toThrow("Incomplete");
    expect(() => validateDocumentation({ ...documentation(result(), roles), "README.md": "human text" })).toThrow(
      "Invalid generated",
    );
    expect(() =>
      validateDocumentation({
        ...documentation(result(), roles),
        "README.md": `${generatedMarker}\n${"x".repeat(10 * 1024 * 1024)}`,
      }),
    ).toThrow("10 MiB");
  });
  it("never publishes to the default branch", async () => {
    const remote = gitRepository();
    remote.setDefault("generated-docs");
    await expect(publishDocumentation(remote.client, repository, documentation(result(), roles))).rejects.toThrow(
      "default branch",
    );
    expect(remote.client.request).toHaveBeenCalledTimes(1);
  });
  it("does not mistake an unreadable branch for a missing branch", async () => {
    const remote = gitRepository();
    remote.fail(`/repos/${repository}/git/ref/heads/generated-docs`);
    await expect(publishDocumentation(remote.client, repository, documentation(result(), roles))).rejects.toThrow(
      "Injected",
    );
    expect(remote.client.request.mock.calls.every(([, options]) => !options?.method)).toBe(true);
    expect(remote.head).toBeNull();
  });
  it("preserves the last valid publication on API failure without mutation retries", async () => {
    const remote = gitRepository();
    const files = documentation(result(), roles);
    await publishDocumentation(remote.client, repository, files);
    const before = remote.head;
    remote.client.request.mockClear();
    remote.fail(`/repos/${repository}/git/commits`);
    await expect(
      publishDocumentation(remote.client, repository, { ...files, "README.md": files["README.md"] + "\nChanged\n" }),
    ).rejects.toThrow("Injected");
    expect(remote.head).toBe(before);
    expect(remote.client.request.mock.calls.filter(([url]) => url.endsWith("/git/commits"))).toHaveLength(1);
    expect(remote.client.request.mock.calls.some(([, options]) => options?.method === "PATCH")).toBe(false);
  });
  it.each(["unmanaged", "modified", "extra"])("refuses %s branch contents", async (kind) => {
    const remote = gitRepository();
    const files = documentation(result(), roles);
    await publishDocumentation(remote.client, repository, files);
    const before = remote.head;
    if (kind === "unmanaged")
      remote.currentFiles().splice(
        remote.currentFiles().findIndex((entry) => entry.path === ".relis-tracking.json"),
        1,
      );
    if (kind === "modified")
      remote.currentFiles().find((entry) => entry.path === "README.md")!.sha = hash("human edit");
    if (kind === "extra")
      remote.currentFiles().push({ path: "human.md", type: "blob", mode: "100644", sha: hash("human content") });
    await expect(publishDocumentation(remote.client, repository, files)).rejects.toThrow(/[Uu]nmanaged|modified/);
    expect(remote.head).toBe(before);
  });
  it("rejects concurrent publication rather than overwriting the winning commit", async () => {
    const remote = gitRepository();
    const files = documentation(result(), roles);
    await publishDocumentation(remote.client, repository, files);
    const before = remote.head;
    const attempts = await Promise.allSettled([
      publishDocumentation(remote.client, repository, { ...files, "README.md": files["README.md"] + "\nChange A\n" }),
      publishDocumentation(remote.client, repository, { ...files, "README.md": files["README.md"] + "\nChange B\n" }),
    ]);
    expect(attempts.filter((attempt) => attempt.status === "fulfilled")).toHaveLength(1);
    expect(attempts.filter((attempt) => attempt.status === "rejected")).toHaveLength(1);
    expect(remote.commits.get(remote.head!)?.parents).toEqual([before]);
  });
});
