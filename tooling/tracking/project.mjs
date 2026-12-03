import { analyze, graph, report } from "./model.mjs";

export const marker = "<!-- relis-tracking:v1 -->";
export const baselineTitle = "V1 Migration";
const title = "ReLiS Next — Migration";
const select = (name, names) => ({
  name,
  dataType: "SINGLE_SELECT",
  singleSelectOptions: names.map((name, index) => ({
    name,
    color: ["GRAY", "BLUE", "YELLOW", "PURPLE", "GREEN"][index % 5],
    description: name,
  })),
});
const definitions = [
  select("Status", ["Backlog", "Ready", "In progress", "In review", "Done", "Retired"]),
  select("Work level", ["Parent", "Leaf", "PR"]),
  select("Dependency condition", ["Blocked", "Eligible"]),
  select("Release baseline", ["V1", "Outside"]),
  select("Priority", ["P0", "P1", "P2", "P3"]),
  select("Size", ["XS", "S", "M", "L", "XL"]),
  { name: "Iteration", dataType: "TEXT" },
  { name: "Target date", dataType: "DATE" },
];
export const viewDefinitions = [
  { name: "Release roadmap", layout: "table", filter: "is:issue work-level:Parent" },
  { name: "Current work", layout: "board", filter: "is:open work-level:Leaf -status:Backlog" },
  { name: "Review queue", layout: "table", filter: "is:pr is:open -is:draft" },
  { name: "Dependencies", layout: "table", filter: "is:open dependency-condition:Blocked" },
  { name: "Release readiness", layout: "table", filter: "is:issue work-level:Leaf release-baseline:V1" },
];

/** Execute bounded mutation batches; never retry an unknown outcome. */
export async function mutate(client, operations, { batchSize = 5 } = {}) {
  if (!Number.isInteger(batchSize) || batchSize < 1 || batchSize > 20)
    throw new Error("Mutation batch size must be between 1 and 20.");
  const results = [];
  for (let start = 0; start < operations.length; start += batchSize) {
    const batch = operations.slice(start, start + batchSize);
    const variables = {};
    const declarations = [];
    const fields = batch.map((operation, index) => {
      declarations.push(`$v${index}:${operation.type}!`);
      variables[`v${index}`] = operation.input;
      return `m${index}:${operation.name}(input:$v${index}) { ${operation.result} }`;
    });
    const data = await client.graphql(`mutation(${declarations.join(",")}) { ${fields.join("\n")} }`, variables);
    results.push(...batch.map((_, index) => data[`m${index}`]));
  }
  return results;
}
const operation = (name, input, result) => ({
  name,
  type: `${name[0].toUpperCase()}${name.slice(1)}Input`,
  input,
  result,
});
const complete = (connection, name) => {
  if (!Array.isArray(connection?.nodes) || connection.pageInfo?.hasNextPage !== false)
    throw new Error(`Incomplete Project ${name}.`);
  return connection.nodes;
};

export async function configureProject(client, repository) {
  const [owner, name] = repository.split("/");
  const data = await client.graphql(
    `query($owner:String!,$name:String!) {
    organization(login:$owner) { id projectsV2(first:100) { nodes { id title number url readme public creator { login __typename } } pageInfo { hasNextPage } } }
    repository(owner:$owner,name:$name) { id }
  }`,
    { owner, name },
  );
  const projects = complete(data.organization?.projectsV2, "inventory");
  const matches = projects.filter((project) => project.readme?.includes(`${marker} ${repository}`));
  // Recover only this App's own interrupted create-before-marker operation.
  const interrupted = projects.filter(
    (project) =>
      project.title === title &&
      !project.readme &&
      client.appSlug &&
      project.creator?.__typename === "Bot" &&
      project.creator.login.toLowerCase().replace(/\[bot\]$/, "") === client.appSlug.toLowerCase(),
  );
  if (
    matches.length > 1 ||
    (!matches.length &&
      (interrupted.length > 1 || projects.some((project) => project.title === title && !interrupted.includes(project))))
  )
    throw new Error(
      `Ambiguous/unmanaged tracking Project; resolve ownership before creating another. App: ${client.appSlug ?? "unknown"}; matching titles: ${JSON.stringify(projects.filter((project) => project.title === title).map((project) => ({ number: project.number, creator: project.creator?.login, emptyReadme: !project.readme })))}.`,
    );
  let project = matches[0] ?? interrupted[0];
  if (!project) {
    [project] = (
      await mutate(client, [
        operation("createProjectV2", { ownerId: data.organization.id, title }, "projectV2 { id number url }"),
      ])
    ).map((result) => result.projectV2);
  }
  await mutate(client, [
    operation(
      "updateProjectV2",
      {
        projectId: project.id,
        shortDescription: "Migration delivery, native dependencies, review queue and release evidence.",
        readme: `${marker} ${repository}\n\nPublic delivery tracking. Dates and estimates are unconfirmed. GitHub Issues own requirements and dependencies. Generated reports link from the repository tracking issue. Project policy: https://github.com/geodes-sms/relis_migration/blob/main/context/project-tracking.md`,
      },
      "projectV2 { id public }",
    ),
  ]);
  if (!project.public) {
    try {
      await mutate(client, [
        operation("updateProjectV2", { projectId: project.id, public: true }, "projectV2 { id public }"),
      ]);
      project.public = true;
    } catch (error) {
      if (!error.message.startsWith("GitHub GraphQL rejected the request (FORBIDDEN;")) throw error;
      // Some installations allow Project content writes but reserve visibility
      // for a human administrator. Prepare the board, then fail live verification
      // with the exact remaining administration step; never report it as public.
      project.visibilityRequiresMaintainer = true;
      console.warn(`A maintainer must set Project visibility to Public: ${project.url}/settings`);
    }
  }
  // Keep repository linking separate: GitHub can require Contents write for it.
  // Maintainers can link the public Project once from the repository Projects UI;
  // recurring tracking does not need permission to write application contents.
  const details = await client.graphql(
    `query($id:ID!) { node(id:$id) { ... on ProjectV2 {
    fields(first:100) { nodes { ... on ProjectV2Field { id name dataType } ... on ProjectV2SingleSelectField { id name dataType options { id name color description } } } pageInfo { hasNextPage } }
    views(first:100) { nodes { id name filter layout } pageInfo { hasNextPage } }
  } } }`,
    { id: project.id },
  );
  const fields = complete(details.node.fields, "fields");
  for (const definition of definitions) {
    const matching = fields.filter((field) => field.name === definition.name);
    if (matching.length > 1) throw new Error(`Duplicate Project field ${definition.name}.`);
    const existing = matching[0];
    if (existing && existing.dataType !== definition.dataType)
      throw new Error(`Incompatible Project field ${definition.name}.`);
    if (!existing) {
      const [created] = await mutate(client, [
        operation(
          "createProjectV2Field",
          { projectId: project.id, ...definition },
          "projectV2Field { ... on ProjectV2Field { id name dataType } ... on ProjectV2SingleSelectField { id name dataType options { id name color description } } }",
        ),
      ]);
      fields.push(created.projectV2Field);
    } else if (definition.singleSelectOptions) {
      const missing = definition.singleSelectOptions.filter(
        (option) => !existing.options.some((current) => current.name === option.name),
      );
      if (missing.length) {
        const [updated] = await mutate(client, [
          operation(
            "updateProjectV2Field",
            { fieldId: existing.id, singleSelectOptions: [...existing.options, ...missing] },
            "projectV2Field { ... on ProjectV2SingleSelectField { options { id name color description } } }",
          ),
        ]);
        existing.options = updated.projectV2Field.options;
      }
    }
  }
  const views = complete(details.node.views, "views");
  for (const view of viewDefinitions) {
    const existing = views.find((existing) => existing.name === view.name);
    if (!existing)
      await client.request(`/orgs/${owner}/projectsV2/${project.number}/views`, { method: "POST", body: view });
    else if (existing.filter !== view.filter || existing.layout.toLowerCase().replace("_layout", "") !== view.layout)
      await mutate(client, [
        operation(
          "updateProjectV2View",
          { viewId: existing.id, filter: view.filter, layout: `${view.layout.toUpperCase()}_LAYOUT` },
          "projectV2View { id }",
        ),
      ]);
  }
  return { ...project, fields };
}

export async function baseline(client, snapshot, bootstrap) {
  const path = `/repos/${snapshot.repository}`;
  const milestones = await client.pages(`${path}/milestones?state=all`);
  const matches = milestones.filter((item) => item.description?.includes(marker));
  if (matches.length > 1) throw new Error("Ambiguous migration milestone.");
  let milestone = matches[0];
  if (!milestone) {
    if (!bootstrap) throw new Error("Migration baseline missing; a maintainer must run bootstrap explicitly.");
    if (milestones.some((item) => item.title === baselineTitle))
      throw new Error("Unmanaged migration milestone already exists.");
    const numbers = snapshot.issues
      .filter((issue) => issue.reason !== "NOT_PLANNED" && !issue.labels.includes("tracking:meta"))
      .map((issue) => issue.number);
    milestone = await client.request(`${path}/milestones`, {
      method: "POST",
      body: {
        title: baselineTitle,
        description: `${marker}\nInitial required migration scope. No committed release date. New scope requires a human milestone decision.\nBaseline issue numbers: ${numbers.join(",")}`,
      },
    });
  }
  // A milestone alone is not a completed import: explicit bootstrap can safely
  // resume after an interrupted mutation batch. Routine sync never expands scope.
  if (bootstrap) {
    const manifest = milestone.description.match(/Baseline issue numbers: ([\d,]+)/)?.[1];
    if (!manifest) throw new Error("Missing initial baseline manifest; refusing to infer scope.");
    const numbers = manifest.split(",").map(Number);
    const issues = numbers.map((number) => snapshot.issues.find((issue) => issue.number === number));
    if (issues.some((issue) => !issue)) throw new Error("An initial baseline issue is missing.");
    if (issues.some((issue) => issue.milestone !== null && issue.milestone !== milestone.number))
      throw new Error("Existing milestone assignments conflict with the initial baseline.");
    const missing = issues.filter((issue) => issue.milestone !== milestone.number);
    await mutate(
      client,
      missing.map((issue) =>
        operation("updateIssue", { id: issue.id, milestoneId: milestone.node_id }, "issue { id }"),
      ),
      { batchSize: 5 },
    );
    for (const issue of missing) issue.milestone = milestone.number;
  }
  return milestone;
}

/** Human Ready is preserved; machine eligibility never promotes Backlog. */
export function desiredStatus(row, current) {
  if (row.state === "CLOSED") return row.reason === "COMPLETED" ? "Done" : "Retired";
  if (row.pullStage) return row.pullStage;
  return ["Ready", "In progress", "In review"].includes(current) ? current : "Backlog";
}

async function projectItems(client, projectId, filter = null) {
  const items = [];
  let after = null;
  const cursors = new Set();
  for (let page = 0; page < 100; page++) {
    const data = await client.graphql(
      `query($id:ID!,$after:String,$filter:String) { node(id:$id) { ... on ProjectV2 { items(first:100,after:$after,query:$filter) {
      nodes { id content { ... on Issue { id url } ... on PullRequest { id url } } fieldValues(first:100) { nodes { ... on ProjectV2ItemFieldSingleSelectValue { optionId field { ... on ProjectV2SingleSelectField { id name } } } } pageInfo { hasNextPage } } }
      pageInfo { hasNextPage endCursor }
    } } } }`,
      { id: projectId, after, filter },
    );
    const connection = data.node?.items;
    if (!Array.isArray(connection?.nodes)) throw new Error("Incomplete Project items.");
    items.push(...connection.nodes);
    if (connection.pageInfo.hasNextPage === false) break;
    after = connection.pageInfo.endCursor;
    if (!after || cursors.has(after) || page === 99) throw new Error("Incomplete Project item pagination.");
    cursors.add(after);
  }
  for (const item of items) complete(item.fieldValues, "item field values");
  return items;
}

export async function syncItems(client, project, analysis, pulls) {
  const items = await projectItems(client, project.id);
  const targets = [
    ...analysis.rows,
    ...pulls.map((pull) => ({
      ...pull,
      leaf: true,
      isPull: true,
      reason: null,
      pullStage: pull.draft ? "In progress" : "In review",
      gates: [],
      inBaseline: false,
    })),
  ];
  const missing = targets.filter((target) => !items.some((item) => item.content?.id === target.id));
  const added = await mutate(
    client,
    missing.map((target) =>
      operation("addProjectV2ItemById", { projectId: project.id, contentId: target.id }, "item { id }"),
    ),
    { batchSize: 1 },
  );
  added.forEach((result, index) =>
    items.push({
      id: result.item.id,
      content: { id: missing[index].id },
      fieldValues: { nodes: [], pageInfo: { hasNextPage: false } },
    }),
  );
  const updates = [];
  const invalidReady = [];
  let unsized = 0;
  let unprioritized = 0;
  for (const target of targets) {
    const item = items.find((item) => item.content?.id === target.id);
    const value = (name) => item.fieldValues.nodes.find((value) => value.field?.name === name)?.optionId;
    const status = project.fields.find((field) => field.name === "Status");
    const current = status.options.find((option) => option.id === value("Status"))?.name;
    if (current === "Ready" && (target.gates.length || !target.assignees?.length)) invalidReady.push(target.number);
    if (!target.isPull && target.leaf && target.inBaseline && target.state === "OPEN") {
      if (!value("Size")) unsized++;
      if (!value("Priority")) unprioritized++;
    }
    const desired = {
      Status: desiredStatus(target, current),
      "Work level": target.isPull ? "PR" : target.leaf ? "Leaf" : "Parent",
      "Dependency condition": target.gates.length ? "Blocked" : "Eligible",
      "Release baseline": target.inBaseline ? "V1" : "Outside",
    };
    for (const [name, optionName] of Object.entries(desired)) {
      const field = project.fields.find((field) => field.name === name);
      const option = field.options.find((option) => option.name === optionName);
      if (!option) throw new Error(`Missing Project option ${name}/${optionName}.`);
      if (value(name) !== option.id)
        updates.push(
          operation(
            "updateProjectV2ItemFieldValue",
            { projectId: project.id, itemId: item.id, fieldId: field.id, value: { singleSelectOptionId: option.id } },
            "projectV2Item { id }",
          ),
        );
    }
  }
  await mutate(client, updates, { batchSize: 5 });
  return { added: missing.length, updatedFields: updates.length, invalidReady, unsized, unprioritized };
}

/** Verify visibility, saved views and filter semantics against the live Project. */
export async function verifyProject(client, project, analysis, { settleMs = 2000 } = {}) {
  const data = await client.graphql(
    `query($id:ID!) { node(id:$id) { ... on ProjectV2 {
    public views(first:100) { nodes { name filter layout } pageInfo { hasNextPage } }
  } } }`,
    { id: project.id },
  );
  const current = data.node;
  if (!current?.public)
    throw new Error(
      `Tracking Project is not public. A maintainer must set visibility to Public at ${project.url}/settings, then rerun tracking.`,
    );
  const views = complete(current.views, "verification views");
  for (const definition of viewDefinitions) {
    if (
      !views.some(
        (view) =>
          view.name === definition.name &&
          view.filter === definition.filter &&
          view.layout.toLowerCase().replace("_layout", "") === definition.layout,
      )
    )
      throw new Error(`Missing/changed tracking view ${definition.name}.`);
  }
  const groups = [
    { filter: viewDefinitions[0].filter, expected: analysis.rows.filter((row) => !row.leaf) },
    { filter: viewDefinitions[4].filter, expected: analysis.rows.filter((row) => row.leaf && row.inBaseline) },
  ];
  async function differences() {
    const missing = new Map();
    let unexpected = 0;
    const counts = [];
    for (const group of groups) {
      const items = await projectItems(client, project.id, group.filter);
      const urls = new Set(items.map((item) => item.content?.url));
      const expected = new Set(group.expected.map((row) => row.url));
      for (const row of group.expected) if (!urls.has(row.url)) missing.set(row.url, row);
      unexpected += items.filter((item) => !expected.has(item.content?.url)).length + items.length - urls.size;
      counts.push(`${items.length}/${expected.size}`);
    }
    return { missing: [...missing.values()], unexpected, counts };
  }
  let difference = await differences();
  const mismatched = () => difference.missing.length > 0 || difference.unexpected > 0;
  let refreshedIndexItems = 0;
  // A vendor timeout can leave correct stored values absent from search. Refresh
  // only known, missing records and automation-owned derived fields, once. Never
  // touch human planning fields or unknown/extra Project records to force a pass.
  if (mismatched() && !difference.unexpected && project.fields?.length) {
    const all = await projectItems(client, project.id);
    for (const row of difference.missing) {
      const item = all.find((item) => item.content?.url === row.url);
      if (!item) continue;
      for (const [name, optionName] of [
        ["Work level", row.leaf ? "Leaf" : "Parent"],
        ["Release baseline", row.inBaseline ? "V1" : "Outside"],
      ]) {
        const field = project.fields.find((field) => field.name === name);
        const option = field?.options.find((option) => option.name === optionName);
        if (!option) throw new Error(`Missing Project option ${name}/${optionName}.`);
        await mutate(client, [
          operation(
            "clearProjectV2ItemFieldValue",
            { projectId: project.id, itemId: item.id, fieldId: field.id },
            "projectV2Item { id }",
          ),
        ]);
        await mutate(client, [
          operation(
            "updateProjectV2ItemFieldValue",
            { projectId: project.id, itemId: item.id, fieldId: field.id, value: { singleSelectOptionId: option.id } },
            "projectV2Item { id }",
          ),
        ]);
      }
      refreshedIndexItems++;
    }
    for (let attempt = 0; attempt < 3 && mismatched(); attempt++) {
      if (settleMs) await new Promise((resolve) => setTimeout(resolve, settleMs));
      difference = await differences();
    }
  }
  if (mismatched())
    throw new Error(
      `Project filters do not match native membership (parents and leaves actual/expected: ${difference.counts.join(", ")}; missing: ${difference.missing.map((row) => `#${row.number}`).join(", ") || "none"}; unexpected: ${difference.unexpected}).`,
    );
  return {
    public: true,
    views: viewDefinitions.length,
    parents: groups[0].expected.length,
    baselineLeaves: groups[1].expected.length,
    refreshedIndexItems,
  };
}

/** Only comments owned by this App and the exact marker may be changed. */
export async function upsertComment(client, repository, number, key, content) {
  const path = `/repos/${repository}/issues/${number}/comments`;
  const comments = await client.pages(path);
  const prefix = `${marker} ${key}\n`;
  const matches = comments.filter(
    (comment) =>
      comment.user?.type === "Bot" &&
      comment.performed_via_github_app?.id === Number(process.env.RELIS_TRACKING_APP_ID) &&
      comment.body?.startsWith(prefix),
  );
  if (matches.length > 1) throw new Error(`Duplicate managed comments on #${number}.`);
  const body = `${prefix}${content}`;
  if (!matches.length) return client.request(path, { method: "POST", body: { body } });
  if (matches[0].body !== body)
    return client.request(`/repos/${repository}/issues/comments/${matches[0].id}`, { method: "PATCH", body: { body } });
}

export async function publish(client, snapshot, project, milestone, roles, itemResult) {
  const analysis = analyze(snapshot, { milestone: milestone.number });
  const content = report(analysis, { ...roles, projectUrl: project.url });
  const path = `/repos/${snapshot.repository}`;
  const labels = await client.pages(`${path}/labels`);
  if (!labels.some((label) => label.name === "tracking:meta"))
    await client.request(`${path}/labels`, {
      method: "POST",
      body: {
        name: "tracking:meta",
        color: "64748b",
        description: "Generated delivery tracking; excluded from delivery scope",
      },
    });
  const hubs = await client.pages(`${path}/issues?state=all&labels=tracking%3Ameta`);
  const matches = hubs.filter((issue) => issue.body?.startsWith(marker));
  if (matches.length > 1) throw new Error("Ambiguous tracking report issue.");
  const hub =
    matches[0] ??
    (await client.request(`${path}/issues`, {
      method: "POST",
      body: {
        title: "Migration delivery dashboard and dependency graphs",
        body: `${marker}\n\n[Public Project](${project.url}). Current progress and weekly history are maintained in App-owned comments. Feature dependency graphs are attached to parent issues. This issue is tracking administration and has no delivery credit.`,
        labels: ["tracking:meta"],
      },
    }));
  const warnings =
    `\n\nOpen baseline leaves without a size: ${itemResult.unsized}; without a priority: ${itemResult.unprioritized}.` +
    (itemResult.invalidReady.length
      ? `\n\nHuman review required: Ready issues with unresolved gates or no owner: ${itemResult.invalidReady.map((number) => `#${number}`).join(", ")}.`
      : "");
  await upsertComment(client, snapshot.repository, hub.number, "current", content + warnings);
  // One immutable weekly snapshot, keyed by Monday UTC. Daily current reports
  // remain fresh; prior weekly observations are never rewritten.
  const day = new Date(analysis.generatedAt);
  day.setUTCDate(day.getUTCDate() - ((day.getUTCDay() + 6) % 7));
  const week = day.toISOString().slice(0, 10);
  const comments = await client.pages(`${path}/issues/${hub.number}/comments`);
  if (!comments.some((comment) => comment.body?.startsWith(`${marker} week:${week}\n`)))
    await upsertComment(client, snapshot.repository, hub.number, `week:${week}`, content + warnings);
  for (const row of analysis.rows.filter((row) => !row.leaf)) {
    await upsertComment(
      client,
      snapshot.repository,
      row.number,
      "dependencies",
      `### Native dependency graph\n\nDotted edges contain children; solid edges block work. Ordered child execution and inherited prerequisites remain readiness gates. [Dashboard](${hub.html_url}) · [Project](${project.url})\n\n\`\`\`mermaid\n${graph(analysis, row.number)}\n\`\`\``,
    );
  }
  return {
    analysis,
    markdown: content + warnings,
    hubUrl: hub.html_url,
    projectUrl: project.url,
    milestone: milestone.number,
    ...itemResult,
  };
}
