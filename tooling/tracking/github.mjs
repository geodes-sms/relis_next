import { sign } from "node:crypto";

const text = (value, field) => {
  if (typeof value !== "string") throw new Error(`Missing/invalid GitHub ${field}.`);
  return value;
};
const connection = (value, field) => {
  if (!Array.isArray(value?.nodes) || typeof value?.pageInfo?.hasNextPage !== "boolean")
    throw new Error(`Missing/invalid GitHub ${field} connection.`);
  if (value.pageInfo.hasNextPage) throw new Error(`Truncated GitHub ${field}; refusing a partial report.`);
  return value.nodes;
};

export function githubClient(token, { fetcher = fetch } = {}) {
  if (!token) throw new Error("A GitHub token is required.");
  /**
   * @param {string} path
   * @param {{method?:string,body?:unknown}} options
   */
  async function request(path, { method = "GET", body } = {}) {
    if (!path.startsWith("/") || path.startsWith("//")) throw new Error("GitHub API path must be relative.");
    const response = await fetcher(`https://api.github.com${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
        "Content-Type": "application/json",
        "User-Agent": "ReLiS-Project-Tracking",
        "X-GitHub-Api-Version": "2026-03-10",
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      signal: AbortSignal.timeout(30000),
    });
    // Never print response bodies or credentials. Do not blindly retry mutations:
    // an interrupted response may follow a successful create operation.
    if (!response.ok)
      throw Object.assign(new Error(`GitHub ${method} ${path.split("?")[0]} failed (${response.status}).`), {
        status: response.status,
      });
    return response.status === 204 ? null : response.json();
  }
  async function graphql(query, variables = {}) {
    const result = await request("/graphql", { method: "POST", body: { query, variables } });
    if (result.errors?.length || !result.data) {
      const types = [...new Set((result.errors ?? []).map((error) => error.type ?? "GRAPHQL_ERROR"))];
      const paths = (result.errors ?? [])
        .map((error) => (error.path ?? []).join("."))
        .filter((path) => /^[a-z\d_.]+$/i.test(path));
      // Public mutation validation can explain vendor constraints. Bound it and
      // redact credentials; authentication and arbitrary server bodies stay out.
      const validation = (result.errors ?? [])
        .filter((error) => error.type === "UNPROCESSABLE")
        .map((error) =>
          String(error.message ?? "")
            .split(token)
            .join("[redacted]")
            .replace(/(?:gh[pousr]_|github_pat_)[a-z\d_]+/gi, "[redacted]")
            .replace(/[a-z\d_-]{10,}\.[a-z\d_-]{10,}\.[a-z\d_-]{10,}/gi, "[redacted]")
            .slice(0, 400),
        );
      throw new Error(
        `GitHub GraphQL rejected the request (${types.join(", ")}; paths: ${paths.join(", ") || "unavailable"}); partial data is not accepted.${validation.length ? ` Validation: ${validation.join("; ")}` : ""}`,
      );
    }
    return result.data;
  }
  async function pages(path) {
    const result = [];
    for (let page = 1; page <= 100; page++) {
      const items = await request(`${path}${path.includes("?") ? "&" : "?"}per_page=100&page=${page}`);
      if (!Array.isArray(items)) throw new Error("Invalid paginated GitHub response.");
      result.push(...items);
      if (items.length < 100) return result;
    }
    throw new Error("GitHub pagination exceeded the safety bound; report is incomplete.");
  }
  return { request, graphql, pages };
}

/** @param {Record<string,string>} permissions */
export function validatePermissions(permissions) {
  const required = { organization_projects: "write", issues: "write", pull_requests: "read" };
  const missing = Object.entries(required)
    .filter(([name, access]) => permissions[name] !== "write" && permissions[name] !== access)
    .map(([name, access]) => `${name}=${access}`);
  if (missing.length)
    throw new Error(
      `Tracking App installation lacks required permissions: ${missing.join(", ")}. Save the App permissions and approve the installation's pending permission update.`,
    );
}

export async function installationClient({ appId, privateKey, owner, repository, fetcher = fetch, now = Date.now() }) {
  if (!/^\d+$/.test(String(appId)) || !privateKey || !/^[a-z\d-]+$/i.test(owner) || !/^[a-z\d_.-]+$/i.test(repository))
    throw new Error("Configure the tracking App ID, private key, organization and repository.");
  const encode = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");
  const payload = `${encode({ alg: "RS256", typ: "JWT" })}.${encode({
    iat: Math.floor(now / 1000) - 60,
    exp: Math.floor(now / 1000) + 540,
    iss: String(appId),
  })}`;
  let signature;
  try {
    signature = sign("RSA-SHA256", Buffer.from(payload), privateKey).toString("base64url");
  } catch {
    throw new Error("Invalid tracking App private key; inspect the repository secret.");
  }
  const app = githubClient(`${payload}.${signature}`, { fetcher });
  const installations = await app.pages("/app/installations");
  const matching = installations.filter(
    (installation) => installation.account?.login?.toLowerCase() === owner.toLowerCase(),
  );
  if (matching.length !== 1)
    throw new Error("The tracking App must have one installation in the configured organization.");
  const metadata = await app.request("/app");
  // Scope the token to this repository even if installation selection expands.
  const result = await app.request(`/app/installations/${matching[0].id}/access_tokens`, {
    method: "POST",
    body: { repositories: [repository] },
  });
  const client = githubClient(text(result.token, "installation token"), { fetcher });
  return {
    ...client,
    appSlug: text(metadata.slug, "App slug"),
    appOwner: metadata.owner?.login,
    installationUrl: matching[0].html_url,
    requestedPermissions: metadata.permissions ?? {},
    installationPermissions: result.permissions ?? matching[0].permissions ?? {},
    revoke: () => client.request("/installation/token", { method: "DELETE" }),
  };
}

const issueQuery = `query($owner:String!,$name:String!,$after:String) {
  repository(owner:$owner,name:$name) {
    issues(first:100,after:$after,orderBy:{field:CREATED_AT,direction:ASC}) {
      pageInfo { hasNextPage endCursor }
      nodes { id number title url state stateReason body createdAt updatedAt closedAt
        parent { number repository { nameWithOwner } }
        milestone { number }
        assignees(first:100) { nodes { login } pageInfo { hasNextPage } }
        labels(first:100) { nodes { name } pageInfo { hasNextPage } }
        blockedBy(first:100) { nodes { number repository { nameWithOwner } } pageInfo { hasNextPage } }
      }
    }
  }
}`;
const pullQuery = `query($owner:String!,$name:String!,$after:String) {
  repository(owner:$owner,name:$name) {
    pullRequests(first:100,after:$after,states:[OPEN],orderBy:{field:CREATED_AT,direction:ASC}) {
      pageInfo { hasNextPage endCursor }
      nodes { id number title url state isDraft createdAt updatedAt
        closingIssuesReferences(first:100) { nodes { number repository { nameWithOwner } } pageInfo { hasNextPage } }
        reviewRequests(first:100) { nodes { requestedReviewer { __typename ... on User { login } } } pageInfo { hasNextPage } }
      }
    }
  }
}`;

export async function collect(client, repository) {
  if (!/^[a-z\d_.-]+\/[a-z\d_.-]+$/i.test(repository)) throw new Error("Invalid repository name.");
  const [owner, name] = repository.split("/");
  async function all(query, field) {
    const nodes = [];
    let after = null;
    const cursors = new Set();
    for (let page = 0; page < 100; page++) {
      const data = await client.graphql(query, { owner, name, after });
      const value = data.repository?.[field];
      if (!Array.isArray(value?.nodes) || typeof value?.pageInfo?.hasNextPage !== "boolean")
        throw new Error(`Missing GitHub ${field} page.`);
      nodes.push(...value.nodes);
      if (!value.pageInfo.hasNextPage) return nodes;
      after = value.pageInfo.endCursor;
      if (!after || cursors.has(after)) throw new Error("Missing/repeated GitHub pagination cursor.");
      cursors.add(after);
    }
    throw new Error("GitHub GraphQL pagination exceeded the safety bound.");
  }
  const nativeIssues = await all(issueQuery, "issues");
  const issues = nativeIssues.map((issue) => {
    const blockers = connection(issue.blockedBy, "blockedBy");
    if (
      (issue.parent && issue.parent.repository?.nameWithOwner !== repository) ||
      blockers.some((blocker) => blocker.repository?.nameWithOwner !== repository)
    )
      throw new Error(
        `Cross-repository relationships on #${issue.number} require an explicitly expanded tracking scope.`,
      );
    return {
      id: text(issue.id, "issue ID"),
      number: issue.number,
      title: text(issue.title, "title"),
      url: text(issue.url, "URL"),
      state: issue.state,
      reason: issue.stateReason ?? null,
      body: issue.body ?? "",
      parent: issue.parent?.number ?? null,
      blockers: blockers.map((blocker) => blocker.number),
      assignees: connection(issue.assignees, "assignees").map((user) => text(user.login, "assignee")),
      labels: connection(issue.labels, "labels").map((label) => text(label.name, "label")),
      milestone: issue.milestone?.number ?? null,
      createdAt: text(issue.createdAt, "creation time"),
      updatedAt: text(issue.updatedAt, "update time"),
      closedAt: issue.closedAt ?? null,
    };
  });
  const nativePulls = await all(pullQuery, "pullRequests");
  const pulls = nativePulls.map((pull) => ({
    id: text(pull.id, "PR ID"),
    number: pull.number,
    title: text(pull.title, "PR title"),
    url: text(pull.url, "PR URL"),
    state: pull.state,
    draft: pull.isDraft,
    createdAt: text(pull.createdAt, "PR creation time"),
    closing: connection(pull.closingIssuesReferences, "closing issues")
      .filter((issue) => issue.repository?.nameWithOwner === repository)
      .map((issue) => issue.number),
    reviewers: connection(pull.reviewRequests, "review requests").map(
      (request) => request.requestedReviewer?.login ?? "team review request",
    ),
  }));
  return { repository, issues, pulls };
}
