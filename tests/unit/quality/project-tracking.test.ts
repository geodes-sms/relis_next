import { generateKeyPairSync, verify } from "node:crypto";
import { describe, expect, it, vi } from "vitest";
import { analyze, graph, report } from "../../../tooling/tracking/model.mjs";
import type { TrackedPull } from "../../../tooling/tracking/model.mjs";
import { collect, githubClient, installationClient, validatePermissions } from "../../../tooling/tracking/github.mjs";
import {
  baseline,
  configureProject,
  desiredStatus,
  marker,
  mutate,
  upsertComment,
  syncItems,
  verifyProject,
  viewDefinitions,
} from "../../../tooling/tracking/project.mjs";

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
  milestone: null,
  body: "",
  createdAt: now,
  updatedAt: now,
  closedAt: null,
  ...overrides,
});
const snapshot = (issues: ReturnType<typeof issue>[], pulls: TrackedPull[] = []) => ({ repository, issues, pulls });
const complete = { state: "CLOSED", reason: "COMPLETED" };

describe("native issue hierarchy and honest progress", () => {
  it("counts leaves separately, excludes tracking administration, and distinguishes retired work", () => {
    const data = analyze(
      snapshot([
        issue(1),
        issue(2, { parent: 1, ...complete }),
        issue(3, { parent: 1 }),
        issue(4, { state: "CLOSED", reason: "NOT_PLANNED" }),
        issue(5, { labels: ["tracking:meta"] }),
      ]),
      { now },
    );
    expect(data.totals).toMatchObject({ parents: 1, completedLeaf: 1, openLeaf: 1, notPlanned: 1 });
    expect(data.rows.map((row) => row.number)).not.toContain(5);
    expect(data.candidates.map((row) => row.number)).toEqual([3]);
  });
  it("inherits ancestor blockers without requiring the containing parent to be closed", () => {
    const data = analyze(snapshot([issue(1), issue(2, { blockers: [1] }), issue(3, { parent: 2 })]), { now });
    expect(data.rows.find((row) => row.number === 3)?.gates).toEqual([1]);
    const unblocked = analyze(snapshot([issue(1, complete), issue(2, { blockers: [1] }), issue(3, { parent: 2 })]), {
      now,
    });
    expect(unblocked.candidates.map((row) => row.number)).toEqual([3]);
  });
  it("honors explicit child execution order without inventing native blocking edges", () => {
    const parent = issue(1, { body: "**Child execution order** #2 → #3" });
    const data = analyze(snapshot([parent, issue(2, { parent: 1 }), issue(3, { parent: 1 })]), { now });
    expect(data.candidates.map((row) => row.number)).toEqual([2]);
    expect(data.rows.find((row) => row.number === 3)?.gates).toEqual([2]);
    expect(graph(data, 1)).toContain("i1 -. contains .-> i2");
    expect(graph(data, 1)).not.toContain("i2 -->|blocks| i3");
  });
  it("does not treat closing a prerequisite as not planned as completed approval", () => {
    const data = analyze(
      snapshot([issue(1, { state: "CLOSED", reason: "NOT_PLANNED" }), issue(2, { blockers: [1] })]),
      { now },
    );
    expect(data.candidates).toEqual([]);
    expect(data.totals.completedLeaf).toBe(0);
  });
  it("keeps new work outside a fixed milestone baseline", () => {
    const data = analyze(snapshot([issue(1, { milestone: 7 }), issue(2)]), { now, milestone: 7 });
    expect(data.totals.openLeaf).toBe(1);
    expect(data.totals.outsideBaseline).toBe(1);
  });
  it.each([
    [[], "empty"],
    [[issue(1), issue(1)], "duplicate"],
    [[issue(1, { parent: 9 })], "Missing parent"],
    [[issue(1, { blockers: [9] })], "Missing prerequisite"],
    [[issue(1, { blockers: [2] }), issue(2, { blockers: [1] })], "Dependency cycle"],
    [[issue(1, { parent: 2 }), issue(2, { parent: 1 })], "Parent cycle"],
    [
      [
        issue(1, { body: "**Child execution order** #2 → #3" }),
        issue(2, { parent: 1, blockers: [3] }),
        issue(3, { parent: 1 }),
      ],
      "readiness cycle",
    ],
    [[issue(1, { body: "**Child execution order** #2 → #2" }), issue(2, { parent: 1 })], "Invalid child"],
    [[issue(1, { body: "**Child execution order** #2" }), issue(2)], "outside its native children"],
    [[issue(1, { url: "https://untrusted.example/1" })], "Unexpected issue URL"],
    [[issue(1, { updatedAt: "invalid" })], "Invalid timestamp"],
  ] as const)("rejects invalid or partial graph evidence (%s)", (issues, message) => {
    expect(() => analyze(snapshot([...issues]), { now })).toThrow(message);
  });
  it("aggregates cross-feature blockers and safely renders user-authored labels", () => {
    const data = analyze(
      snapshot([
        issue(1),
        issue(2, { parent: 1 }),
        issue(3),
        issue(4, { parent: 3, blockers: [2], title: '"]\n<script>bad</script>' }),
      ]),
      { now },
    );
    expect(graph(data)).toContain("i1 -->|blocks| i3");
    expect(graph(data, 3)).toContain("i2 -->|blocks| i4");
    expect(graph(data, 3)).not.toContain("<script>");
    expect(() => graph(data, 999)).toThrow("Unknown graph parent");
  });
  it("separates draft implementation from review and labels review age honestly", () => {
    const pulls = [
      {
        id: "p1",
        number: 11,
        url: "https://github.com/example/relis/pull/11",
        state: "OPEN",
        draft: true,
        closing: [1],
        createdAt: "2026-12-01T12:00:00Z",
      },
      {
        id: "p2",
        number: 12,
        url: "https://github.com/example/relis/pull/12",
        state: "OPEN",
        draft: false,
        closing: [2],
        createdAt: "2026-12-02T12:00:00Z",
      },
    ];
    const data = analyze(snapshot([issue(1), issue(2)], pulls), { now });
    expect(data.rows.map((row) => row.pullStage)).toEqual(["In progress", "In review"]);
    expect(data.queue).toHaveLength(1);
    expect(data.queue[0]).toMatchObject({ ageDays: 1, ageBasis: "PR opened; review-request time unavailable" });
    const markdown = report(data, { lead: "professor", reviewers: ["reviewer"] });
    expect(markdown).toContain("Exact release and internship dates are unconfirmed");
    expect(markdown).toContain("| Measure | Count |\n| --- | ---: |");
    expect(markdown).toContain("not an independent assertion");
    expect(markdown).not.toContain("July 31");
  });
});

const pageInfo = { hasNextPage: false, endCursor: null };
const nodes = (items: object[] = []) => ({ nodes: items, pageInfo });
const native = (number: number, overrides = {}) => ({
  ...issue(number),
  stateReason: null,
  parent: null,
  milestone: null,
  assignees: nodes(),
  labels: nodes(),
  blockedBy: nodes(),
  ...overrides,
});
const response = (data: object, status = 200) => new Response(JSON.stringify(data), { status });

describe("GitHub collection boundaries", () => {
  it("rejects insufficient installed permissions before writes and accepts read/write grants correctly", () => {
    expect(() => validatePermissions({ organization_projects: "write", issues: "read" })).toThrow(
      "issues=write, pull_requests=read",
    );
    expect(() => validatePermissions({ issues: "write", pull_requests: "read" })).toThrow(
      "organization_projects=write",
    );
    expect(() =>
      validatePermissions({ organization_projects: "write", issues: "write", pull_requests: "read" }),
    ).not.toThrow();
    expect(() =>
      validatePermissions({ organization_projects: "write", issues: "write", pull_requests: "write" }),
    ).not.toThrow();
  });
  it("collects every issue page and keeps PRs in a separate collection", async () => {
    const graphql = vi
      .fn()
      .mockResolvedValueOnce({
        repository: { issues: { nodes: [native(1)], pageInfo: { hasNextPage: true, endCursor: "next" } } },
      })
      .mockResolvedValueOnce({ repository: { issues: nodes([native(2)]) } })
      .mockResolvedValueOnce({ repository: { pullRequests: nodes() } });
    const data = await collect({ graphql }, repository);
    expect(data.issues.map((item) => item.number)).toEqual([1, 2]);
    expect(graphql.mock.calls[1]?.[1]).toMatchObject({ after: "next" });
    expect(data.pulls).toEqual([]);
  });
  it.each([
    native(1, { blockedBy: { nodes: [], pageInfo: { hasNextPage: true } } }),
    native(1, { blockedBy: nodes([{ number: 3, repository: { nameWithOwner: "other/repo" } }]) }),
    native(1, { parent: { number: 3, repository: { nameWithOwner: "other/repo" } } }),
  ])("rejects truncated or out-of-scope relationships", async (record) => {
    const graphql = vi.fn().mockResolvedValue({ repository: { issues: nodes([record]) } });
    await expect(collect({ graphql }, repository)).rejects.toThrow(/Truncated|expanded tracking scope/);
  });
  it("rejects repeated pagination cursors", async () => {
    const graphql = vi.fn().mockResolvedValue({
      repository: { issues: { nodes: [native(1)], pageInfo: { hasNextPage: true, endCursor: "same" } } },
    });
    await expect(collect({ graphql }, repository)).rejects.toThrow("repeated");
  });
  it("rejects GraphQL partial data and does not expose API messages or credentials", async () => {
    const fetcher = vi
      .fn()
      .mockResolvedValue(
        response({ data: { repository: {} }, errors: [{ type: "FORBIDDEN", message: "sensitive-body" }] }),
      );
    await expect(githubClient("private-token", { fetcher }).graphql("query {}")).rejects.toThrow(
      "partial data is not accepted",
    );
    try {
      await githubClient("private-token", { fetcher }).graphql("query {}");
    } catch (error) {
      expect(String(error)).not.toMatch(/private-token|sensitive-body/);
    }
  });
  it("does not retry a failed mutation or leak the server response", async () => {
    const fetcher = vi.fn().mockResolvedValue(response({ token: "secret" }, 503));
    await expect(
      githubClient("private-token", { fetcher }).request("/example", { method: "POST", body: {} }),
    ).rejects.toThrow("503");
    expect(fetcher).toHaveBeenCalledTimes(1);
    await expect(githubClient("private-token", { fetcher }).request("//untrusted.example")).rejects.toThrow("relative");
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
  it("bounds public validation diagnostics and redacts credential forms", async () => {
    const fetcher = vi.fn().mockResolvedValue(
      response({
        errors: [
          {
            type: "UNPROCESSABLE",
            path: ["m0"],
            message: `Constraint failed private-token ghp_sensitivecredential123 ${"x".repeat(1000)}`,
          },
        ],
      }),
    );
    let message = "";
    try {
      await githubClient("private-token", { fetcher }).graphql("mutation {}");
    } catch (error) {
      message = String(error);
    }
    expect(message).toContain("Constraint failed [redacted] [redacted]");
    expect(message).not.toMatch(/private-token|sensitivecredential/);
    expect(message.length).toBeLessThan(600);
  });
  it("uses a bounded, signed App JWT and revokes the short-lived installation token", async () => {
    const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
    const pem = privateKey.export({ type: "pkcs8", format: "pem" }).toString();
    const fetcher = vi
      .fn()
      .mockResolvedValueOnce(response([{ id: 42, account: { login: "example" }, permissions: { issues: "read" } }]))
      .mockResolvedValueOnce(response({ slug: "tracking", permissions: { issues: "write" } }))
      .mockResolvedValueOnce(response({ token: "installation-token", permissions: { issues: "write" } }))
      .mockResolvedValueOnce(new Response(null, { status: 204 }));
    const client = await installationClient({
      appId: "123",
      privateKey: pem,
      owner: "example",
      repository: "relis",
      fetcher,
      now: Date.parse(now),
    });
    const options = fetcher.mock.calls[0]?.[1] as RequestInit;
    const headers = options.headers as Record<string, string>;
    const jwt = headers.Authorization.slice(7).split(".");
    expect(verify("RSA-SHA256", Buffer.from(`${jwt[0]}.${jwt[1]}`), publicKey, Buffer.from(jwt[2]!, "base64url"))).toBe(
      true,
    );
    const payload = JSON.parse(Buffer.from(jwt[1]!, "base64url").toString()) as {
      iss: string;
      exp: number;
      iat: number;
    };
    expect(payload.iss).toBe("123");
    expect(payload.exp - payload.iat).toBe(600);
    await client.revoke();
    expect(client.appSlug).toBe("tracking");
    expect(client.installationPermissions).toEqual({ issues: "write" });
    expect(fetcher.mock.calls[2]?.[1]).toMatchObject({ body: JSON.stringify({ repositories: ["relis"] }) });
    expect(fetcher.mock.calls[3]?.[1]).toMatchObject({ method: "DELETE" });
  });
  it("rejects invalid keys", async () => {
    await expect(
      installationClient({ appId: "123", privateKey: "invalid", owner: "example", repository: "relis" }),
    ).rejects.toThrow("Invalid tracking App private key");
  });
  it.each([
    { installations: [] },
    {
      installations: [
        { id: 1, account: { login: "example" } },
        { id: 2, account: { login: "example" } },
      ],
    },
  ])("rejects missing or ambiguous installation ownership", async ({ installations }) => {
    const { privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
    const fetcher = vi.fn().mockResolvedValue(response(installations));
    await expect(
      installationClient({
        appId: "123",
        privateKey: privateKey.export({ type: "pkcs8", format: "pem" }).toString(),
        owner: "example",
        repository: "relis",
        fetcher,
      }),
    ).rejects.toThrow("one installation");
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
});

describe("safe Project synchronization", () => {
  it("repairs stale view filters and prepares content when visibility needs a human administrator", async () => {
    const definitions = {
      Status: ["Backlog", "Ready", "In progress", "In review", "Done", "Retired"],
      "Work level": ["Parent", "Leaf", "PR"],
      "Dependency condition": ["Blocked", "Eligible"],
      "Release baseline": ["V1", "Outside"],
      Priority: ["P0", "P1", "P2", "P3"],
      Size: ["XS", "S", "M", "L", "XL"],
    };
    const fields = [
      ...Object.entries(definitions).map(([name, options]) => ({
        id: name,
        name,
        dataType: "SINGLE_SELECT",
        options: options.map((name) => ({ id: name, name })),
      })),
      { id: "iteration", name: "Iteration", dataType: "TEXT" },
      { id: "date", name: "Target date", dataType: "DATE" },
    ];
    const project = {
      id: "project",
      title: "ReLiS Next — Migration",
      public: false,
      url: "https://github.com/orgs/example/projects/7",
      readme: `${marker} ${repository}`,
    };
    const graphql = vi
      .fn()
      .mockResolvedValueOnce({ organization: { projectsV2: nodes([project]) }, repository: { id: "repo" } })
      .mockResolvedValueOnce({ m0: { projectV2: { id: "project" } } })
      .mockRejectedValueOnce(
        new Error("GitHub GraphQL rejected the request (FORBIDDEN; paths: m0); partial data is not accepted."),
      )
      .mockResolvedValueOnce({
        node: {
          fields: nodes(fields),
          views: nodes(
            viewDefinitions.map((view, index) => ({
              ...view,
              id: `view-${index}`,
              filter: index === 0 ? 'is:issue "Work level":Parent' : view.filter,
            })),
          ),
        },
      })
      .mockResolvedValueOnce({ m0: { projectV2View: { id: "view-0" } } });
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    try {
      const result = await configureProject({ graphql, request: vi.fn() }, repository);
      expect(result).toMatchObject({ public: false, visibilityRequiresMaintainer: true });
      expect(graphql.mock.calls[1]?.[1]).toMatchObject({ v0: { projectId: "project" } });
      expect(graphql.mock.calls[1]?.[1].v0).not.toHaveProperty("public");
      expect(graphql.mock.calls[4]?.[1]).toEqual({
        v0: { viewId: "view-0", filter: "is:issue work-level:Parent", layout: "TABLE_LAYOUT" },
      });
      expect(warn).toHaveBeenCalledWith(expect.stringContaining(`${project.url}/settings`));
    } finally {
      warn.mockRestore();
    }
  });
  it("verifies returned view membership even when counts are stale or wrong members have the same count", async () => {
    const current = {
      public: true,
      views: nodes(viewDefinitions.map((view) => ({ ...view, layout: `${view.layout.toUpperCase()}_LAYOUT` }))),
    };
    let leaf = issue(2);
    const item = (row: ReturnType<typeof issue>) => ({
      id: `item-${row.number}`,
      content: { id: row.id, url: row.url },
      fieldValues: nodes(),
    });
    const client = {
      graphql: vi
        .fn()
        .mockImplementation((query: string, variables: { filter?: string }) =>
          query.includes("views(first")
            ? { node: current }
            : {
                node: {
                  items: { ...nodes([item(variables.filter?.includes("Parent") ? issue(1) : leaf)]), totalCount: 999 },
                },
              },
        ),
    };
    const analysis = analyze(snapshot([issue(1, { milestone: 7 }), issue(2, { parent: 1, milestone: 7 })]), {
      now,
      milestone: 7,
    });
    await expect(verifyProject(client, { id: "project" }, analysis)).resolves.toMatchObject({
      public: true,
      views: 5,
      baselineLeaves: 1,
    });
    leaf = issue(3);
    await expect(verifyProject(client, { id: "project" }, analysis, { settleMs: 0 })).rejects.toThrow(
      "filters do not match",
    );
    current.public = false;
    await expect(verifyProject(client, { id: "project" }, analysis)).rejects.toThrow("not public");
  });
  it.each([true, false])(
    "refreshes only missing derived-field indexes once and rejects persistent disagreement (settles=%s)",
    async (settles) => {
      const analysis = analyze(
        snapshot([issue(1, { ...complete, milestone: 7 }), issue(2, { ...complete, parent: 1, milestone: 7 })]),
        { now, milestone: 7 },
      );
      const fields = [
        {
          id: "work",
          name: "Work level",
          options: [
            { id: "parent", name: "Parent" },
            { id: "leaf", name: "Leaf" },
          ],
        },
        { id: "baseline", name: "Release baseline", options: [{ id: "v1", name: "V1" }] },
      ];
      const items = analysis.rows.map((row) => ({
        id: `item-${row.number}`,
        content: { id: row.id, url: row.url },
        fieldValues: nodes([
          { field: { name: "Size" }, optionId: "XL" },
          { field: { name: "Status" }, optionId: "Done" },
        ]),
      }));
      let indexed = false;
      const writes: string[] = [];
      const graphql = vi.fn().mockImplementation((query: string, variables: Record<string, unknown>) => {
        if (query.includes("views(first"))
          return {
            node: {
              public: true,
              views: nodes(viewDefinitions.map((view) => ({ ...view, layout: `${view.layout.toUpperCase()}_LAYOUT` }))),
            },
          };
        if (query.startsWith("query")) {
          const filter = variables.filter as string | null;
          const selected = !filter ? items : filter.includes("Parent") ? (indexed ? [items[0]] : []) : [items[1]];
          return { node: { items: nodes(selected) } };
        }
        const input = variables.v0 as { fieldId: string; itemId: string };
        expect(["work", "baseline"]).toContain(input.fieldId);
        expect(input.itemId).toBe("item-1");
        writes.push(`${query.includes("clearProject") ? "clear" : "restore"}:${input.fieldId}`);
        if (query.includes("updateProject") && input.fieldId === "baseline" && settles) indexed = true;
        return { m0: { projectV2Item: { id: input.itemId } } };
      });
      const promise = verifyProject({ graphql }, { id: "project", fields }, analysis, { settleMs: 0 });
      if (settles)
        await expect(promise).resolves.toMatchObject({ refreshedIndexItems: 1, parents: 1, baselineLeaves: 1 });
      else await expect(promise).rejects.toThrow("missing: #1");
      expect(writes).toEqual(["clear:work", "restore:work", "clear:baseline", "restore:baseline"]);
      expect(items[0]?.fieldValues.nodes).toContainEqual({ field: { name: "Size" }, optionId: "XL" });
    },
  );
  it("adds missing content once, updates derived fields, and leaves estimates and manual Ready intact", async () => {
    const definitions: Record<string, string[]> = {
      Status: ["Backlog", "Ready", "In progress", "In review", "Done", "Retired"],
      "Work level": ["Parent", "Leaf", "PR"],
      "Dependency condition": ["Blocked", "Eligible"],
      "Release baseline": ["V1", "Outside"],
      Size: ["XS", "S", "M", "L", "XL"],
      Priority: ["P0", "P1", "P2", "P3"],
    };
    const fields = Object.entries(definitions).map(([name, options]) => ({
      id: name,
      name,
      options: options.map((name) => ({ id: name, name })),
    }));
    const items = [
      {
        id: "item-1",
        content: { id: "issue-1" },
        fieldValues: nodes([
          { field: { name: "Status" }, optionId: "Ready" },
          { field: { name: "Size" }, optionId: "M" },
        ]),
      },
    ];
    let nextItem = 2;
    const client = {
      graphql: vi
        .fn()
        .mockImplementation(
          (query: string, variables: Record<string, { value?: { singleSelectOptionId: string } }>) => {
            if (query.startsWith("query")) return { node: { items: nodes(items) } };
            if (query.includes("addProject")) {
              expect(Object.keys(variables)).toHaveLength(1);
              return { m0: { item: { id: `item-${nextItem++}` } } };
            }
            expect(Object.keys(variables).length).toBeLessThanOrEqual(5);
            expect(JSON.stringify(variables)).not.toContain('"fieldId":"Size"');
            expect(JSON.stringify(variables)).not.toContain('"fieldId":"Priority"');
            return Object.fromEntries(
              Object.keys(variables).map((key) => [key.replace("v", "m"), { projectV2Item: { id: "item" } }]),
            );
          },
        ),
    };
    const analysis = analyze(
      snapshot([
        issue(1, { milestone: 7 }),
        issue(2, { milestone: 7, blockers: [1] }),
        issue(3, { milestone: 7, blockers: [1] }),
      ]),
      {
        now,
        milestone: 7,
      },
    );
    const result = await syncItems(client, { id: "project", fields }, analysis, []);
    expect(result).toMatchObject({ added: 2, invalidReady: [1], unsized: 2, unprioritized: 3 });
    expect(nextItem).toBe(4);
    const writes = JSON.stringify(client.graphql.mock.calls.slice(1));
    const inputs = client.graphql.mock.calls
      .slice(1)
      .flatMap((call) => Object.values(call[1] as Record<string, { itemId?: string; fieldId?: string }>));
    expect(inputs.some((input) => input.itemId === "item-1" && input.fieldId === "Status")).toBe(false);
    expect(writes).toContain('"singleSelectOptionId":"Blocked"');
    expect(writes).not.toContain('"singleSelectOptionId":"Done"');
  });
  it("preserves human authorization and records closed-not-planned separately", () => {
    const row = { state: "OPEN", reason: null, pullStage: null };
    expect(desiredStatus(row, "Ready")).toBe("Ready");
    expect(desiredStatus(row, "Done")).toBe("Backlog");
    expect(desiredStatus(row, undefined)).toBe("Backlog");
    expect(desiredStatus({ ...row, pullStage: "In review" }, "Ready")).toBe("In review");
    expect(desiredStatus({ ...row, state: "CLOSED", reason: "NOT_PLANNED" }, "Ready")).toBe("Retired");
    expect(desiredStatus({ ...row, state: "CLOSED", reason: "COMPLETED" }, "Ready")).toBe("Done");
  });
  it("does not expand baseline scope when resuming an interrupted bootstrap", async () => {
    const client = {
      pages: vi
        .fn()
        .mockResolvedValue([
          { number: 7, node_id: "milestone", description: `${marker}\nBaseline issue numbers: 1,2` },
        ]),
      request: vi.fn(),
      graphql: vi.fn().mockResolvedValue({ m0: { issue: { id: "issue-2" } } }),
    };
    const data = snapshot([issue(1, { milestone: 7 }), issue(2), issue(3)]);
    await baseline(client, data, true);
    expect(data.issues.map((issue) => issue.milestone)).toEqual([7, 7, null]);
    expect(client.graphql.mock.calls[0]?.[1]).toEqual({ v0: { id: "issue-2", milestoneId: "milestone" } });
    expect(client.request).not.toHaveBeenCalled();
    client.graphql.mockClear();
    await baseline(client, data, true);
    expect(client.graphql).not.toHaveBeenCalled();
  });
  it("never creates a missing baseline on routine synchronization", async () => {
    const client = { pages: vi.fn().mockResolvedValue([]), request: vi.fn(), graphql: vi.fn() };
    await expect(baseline(client, snapshot([issue(1)]), false)).rejects.toThrow("bootstrap explicitly");
    expect(client.request).not.toHaveBeenCalled();
  });
  it("uses small resumable batches for expensive issue updates", async () => {
    const issues = Array.from({ length: 13 }, (_, index) => issue(index + 1));
    const client = {
      pages: vi.fn().mockResolvedValue([
        {
          number: 7,
          node_id: "milestone",
          description: `${marker}\nBaseline issue numbers: ${issues.map((issue) => issue.number).join(",")}`,
        },
      ]),
      graphql: vi
        .fn()
        .mockImplementation((_query: string, variables: Record<string, { id: string }>) =>
          Object.fromEntries(
            Object.keys(variables).map((key) => [key.replace("v", "m"), { issue: { id: variables[key]?.id } }]),
          ),
        ),
      request: vi.fn(),
    };
    await baseline(client, snapshot(issues), true);
    expect(client.graphql.mock.calls.map((call) => Object.keys(call[1] as object).length)).toEqual([5, 5, 3]);
    await expect(mutate(client, [], { batchSize: 0 })).rejects.toThrow("between 1 and 20");
    expect(issues.every((issue) => issue.milestone === 7)).toBe(true);
  });
  it("records the initial manifest and excludes retired/admin issues", async () => {
    const client = {
      pages: vi.fn().mockResolvedValue([]),
      request: vi.fn().mockImplementation((_path: string, options: { body: { description: string } }) => ({
        number: 7,
        node_id: "milestone",
        description: options.body.description,
      })),
      graphql: vi.fn().mockResolvedValue({ m0: { issue: { id: "issue-1" } } }),
    };
    await baseline(
      client,
      snapshot([
        issue(1),
        issue(2, { state: "CLOSED", reason: "NOT_PLANNED" }),
        issue(3, { labels: ["tracking:meta"] }),
      ]),
      true,
    );
    expect(client.request.mock.calls[0]?.[1].body.description).toContain("Baseline issue numbers: 1");
    expect(client.request.mock.calls[0]?.[1].body).not.toHaveProperty("due_on");
  });
  it("rejects incomplete Project inventory before creating anything", async () => {
    const client = {
      graphql: vi
        .fn()
        .mockResolvedValue({ organization: { projectsV2: { nodes: [], pageInfo: { hasNextPage: true } } } }),
      request: vi.fn(),
    };
    await expect(configureProject(client, repository)).rejects.toThrow("Incomplete Project inventory");
    expect(client.graphql).toHaveBeenCalledTimes(1);
    expect(client.request).not.toHaveBeenCalled();
  });
  it("rejects an unmanaged same-name Project instead of duplicating it", async () => {
    const client = {
      graphql: vi.fn().mockResolvedValue({
        organization: { projectsV2: nodes([{ title: "ReLiS Next — Migration", readme: "Human project" }]) },
      }),
      request: vi.fn(),
    };
    await expect(configureProject(client, repository)).rejects.toThrow("Ambiguous/unmanaged");
    expect(client.graphql).toHaveBeenCalledTimes(1);
  });
  it.each(["tracking", "Tracking[bot]"])(
    "recovers this App's interrupted Project creation without adopting a human Project (%s)",
    async (login) => {
      const project = {
        id: "owned",
        title: "ReLiS Next — Migration",
        readme: "",
        creator: { login, __typename: "Bot" },
      };
      const graphql = vi
        .fn()
        .mockResolvedValueOnce({ organization: { projectsV2: nodes([project]) }, repository: { id: "repo" } })
        .mockRejectedValueOnce(new Error("stop at update"));
      await expect(configureProject({ graphql, appSlug: "tracking" }, repository)).rejects.toThrow("stop at update");
      expect(graphql.mock.calls[1]?.[0]).toContain("updateProjectV2");
      expect(graphql.mock.calls[1]?.[0]).not.toContain("createProjectV2");
      project.creator.login = "tracking";
      project.creator.__typename = "User";
      const other = vi.fn().mockResolvedValue({ organization: { projectsV2: nodes([project]) } });
      await expect(configureProject({ graphql: other, appSlug: "tracking" }, repository)).rejects.toThrow(
        "Ambiguous/unmanaged",
      );
      expect(other).toHaveBeenCalledTimes(1);
    },
  );
  it("batches mutations without retrying or continuing after a partial failure", async () => {
    const client = { graphql: vi.fn().mockRejectedValue(new Error("partial data")) };
    const operations = Array.from({ length: 25 }, () => ({
      name: "updateIssue",
      type: "UpdateIssueInput",
      input: { id: "issue" },
      result: "issue { id }",
    }));
    await expect(mutate(client, operations, { batchSize: 20 })).rejects.toThrow("partial data");
    expect(client.graphql).toHaveBeenCalledTimes(1);
    expect(Object.keys(client.graphql.mock.calls[0]?.[1] as object)).toHaveLength(20);
  });
  it("leaves human comments intact, repairs only App-owned comments, and avoids identical writes", async () => {
    vi.stubEnv("RELIS_TRACKING_APP_ID", "123");
    try {
      const owned = {
        id: 2,
        user: { type: "Bot" },
        performed_via_github_app: { id: 123 },
        body: `${marker} current\nold`,
      };
      const human = { id: 1, user: { type: "User" }, body: `${marker} current\nhuman content` };
      const client = { pages: vi.fn().mockResolvedValue([human, owned]), request: vi.fn() };
      await upsertComment(client, repository, 1, "current", "new");
      expect(client.request).toHaveBeenCalledWith(`/repos/${repository}/issues/comments/2`, {
        method: "PATCH",
        body: { body: `${marker} current\nnew` },
      });
      owned.body = `${marker} current\nnew`;
      client.request.mockClear();
      await upsertComment(client, repository, 1, "current", "new");
      expect(client.request).not.toHaveBeenCalled();
      client.pages.mockResolvedValue([human]);
      await upsertComment(client, repository, 1, "current", "new");
      expect(client.request.mock.calls[0]?.[0]).toBe(`/repos/${repository}/issues/1/comments`);
    } finally {
      vi.unstubAllEnvs();
    }
  });
});
