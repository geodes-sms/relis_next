/**
 * @typedef {{id:string,number:number,title:string,url:string,state:string,reason:string|null,parent:number|null,blockers:number[],labels:string[],assignees:string[],milestone:number|null,body:string,createdAt:string,updatedAt:string,closedAt:string|null}} TrackedIssue
 * @typedef {{id:string,number:number,title?:string,url:string,state:string,draft:boolean,closing:number[],createdAt:string,reviewers?:string[],reviewRequestedAt?:string}} TrackedPull
 */
/**
 * A complete native GitHub snapshot is required before deriving progress.
 * @param {{repository:string,issues:TrackedIssue[],pulls:TrackedPull[]}} snapshot
 * @param {{now?:string,milestone?:number|null}} options
 */
export function analyze(snapshot, { now = new Date().toISOString(), milestone = null } = {}) {
  const instant = Date.parse(now);
  if (!Number.isFinite(instant)) throw new Error("Invalid reporting time.");
  if (!snapshot?.repository || !Array.isArray(snapshot.issues) || !Array.isArray(snapshot.pulls))
    throw new Error("Incomplete tracking snapshot.");
  if (!snapshot.issues.length) throw new Error("No issues discovered; refusing an empty success report.");
  const issues = snapshot.issues.filter((issue) => !issue.labels.includes("tracking:meta"));
  const byNumber = new Map();
  for (const issue of issues) {
    if (!Number.isInteger(issue.number) || issue.number < 1 || byNumber.has(issue.number))
      throw new Error("Invalid or duplicate issue number.");
    if (!["OPEN", "CLOSED"].includes(issue.state)) throw new Error(`Invalid state for #${issue.number}.`);
    if (issue.url !== `https://github.com/${snapshot.repository}/issues/${issue.number}`)
      throw new Error(`Unexpected issue URL for #${issue.number}.`);
    if (!Number.isFinite(Date.parse(issue.updatedAt))) throw new Error(`Invalid timestamp for #${issue.number}.`);
    byNumber.set(issue.number, issue);
  }
  const children = new Map();
  const sequences = new Map();
  for (const issue of issues) {
    if (issue.parent !== null) {
      if (!byNumber.has(issue.parent)) throw new Error(`Missing parent #${issue.parent} for #${issue.number}.`);
      children.set(issue.parent, [...(children.get(issue.parent) ?? []), issue.number]);
    }
    for (const blocker of issue.blockers) {
      if (!byNumber.has(blocker)) throw new Error(`Missing prerequisite #${blocker} for #${issue.number}.`);
    }
    const sequence = issue.body.match(/\*\*Child execution order\*\*\s*([^\n]+)/i)?.[1];
    if (sequence) {
      const numbers = [...sequence.matchAll(/#(\d+)/g)].map((match) => Number(match[1]));
      if (!numbers.length || new Set(numbers).size !== numbers.length)
        throw new Error(`Invalid child execution order in #${issue.number}.`);
      sequences.set(issue.number, numbers);
    }
  }
  for (const [parent, sequence] of sequences) {
    for (const number of sequence) {
      if (byNumber.get(number)?.parent !== parent)
        throw new Error(`Execution order in #${parent} references #${number} outside its native children.`);
    }
  }
  function assertAcyclic(edges, kind) {
    const visiting = new Set();
    const visited = new Set();
    function visit(number) {
      if (visiting.has(number)) throw new Error(`${kind} cycle involving #${number}.`);
      if (visited.has(number)) return;
      visiting.add(number);
      for (const target of edges(number)) visit(target);
      visiting.delete(number);
      visited.add(number);
    }
    for (const issue of issues) visit(issue.number);
  }
  assertAcyclic((number) => (byNumber.get(number).parent === null ? [] : [byNumber.get(number).parent]), "Parent");
  assertAcyclic((number) => byNumber.get(number).blockers, "Dependency");
  const completed = (number) => {
    const issue = byNumber.get(number);
    return issue.state === "CLOSED" && issue.reason === "COMPLETED";
  };
  function root(number) {
    let issue = byNumber.get(number);
    while (issue.parent !== null) issue = byNumber.get(issue.parent);
    return issue.number;
  }
  const rows = issues.map((issue) => {
    const gates = new Set();
    let current = issue;
    while (current) {
      for (const blocker of current.blockers) if (!completed(blocker)) gates.add(blocker);
      const sequence = sequences.get(current.parent);
      const position = sequence?.indexOf(current.number) ?? -1;
      if (position >= 0)
        for (const previous of sequence.slice(0, position)) if (!completed(previous)) gates.add(previous);
      current = current.parent === null ? null : byNumber.get(current.parent);
    }
    const linked = snapshot.pulls.filter((pull) => pull.state === "OPEN" && pull.closing.includes(issue.number));
    return {
      ...issue,
      leaf: !children.has(issue.number),
      root: root(issue.number),
      gates: [...gates].sort((a, b) => a - b),
      sequenceEligible: issue.state === "OPEN" && gates.size === 0,
      pullStage: linked.some((pull) => !pull.draft) ? "In review" : linked.length ? "In progress" : null,
      ageDays: Math.max(0, Math.floor((instant - Date.parse(issue.updatedAt)) / 86400000)),
      inBaseline: milestone === null || issue.milestone === milestone,
    };
  });
  const readiness = new Map(rows.map((row) => [row.number, row]));
  assertAcyclic((number) => readiness.get(number).gates, "Inherited/ordered readiness");
  const baseline = rows.filter((row) => row.inBaseline && row.reason !== "NOT_PLANNED");
  const leaf = baseline.filter((row) => row.leaf);
  const queue = snapshot.pulls
    .filter((pull) => pull.state === "OPEN" && !pull.draft)
    .map((pull) => ({
      ...pull,
      ageDays: Math.max(0, Math.floor((instant - Date.parse(pull.reviewRequestedAt ?? pull.createdAt)) / 86400000)),
      ageBasis: pull.reviewRequestedAt ? "review requested" : "PR opened; review-request time unavailable",
    }))
    .sort((a, b) => b.ageDays - a.ageDays || a.number - b.number);
  return {
    repository: snapshot.repository,
    generatedAt: now,
    milestone,
    rows,
    queue,
    totals: {
      parents: baseline.filter((row) => !row.leaf).length,
      openLeaf: leaf.filter((row) => row.state === "OPEN").length,
      completedLeaf: leaf.filter((row) => row.state === "CLOSED" && row.reason === "COMPLETED").length,
      notPlanned: rows.filter((row) => row.reason === "NOT_PLANNED").length,
      outsideBaseline: rows.filter((row) => !row.inBaseline && row.state === "OPEN").length,
      blockedLeaf: leaf.filter((row) => row.state === "OPEN" && row.gates.length > 0).length,
      unassignedLeaf: leaf.filter((row) => row.state === "OPEN" && !row.assignees.length).length,
      reviewQueue: queue.length,
    },
    candidates: leaf.filter((row) => row.sequenceEligible).sort((a, b) => a.number - b.number),
  };
}

const label = (text) =>
  String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/[\r\n`]/g, " ");

/**
 * Render containment separately from native prerequisite edges.
 * @param {ReturnType<typeof analyze>} analysis
 * @param {number|null} parent
 */
export function graph(analysis, parent = null) {
  const byNumber = new Map(analysis.rows.map((row) => [row.number, row]));
  let selected = analysis.rows.filter((row) => row.parent === null && row.reason !== "NOT_PLANNED");
  if (parent !== null) {
    if (!byNumber.has(parent)) throw new Error(`Unknown graph parent #${parent}.`);
    selected = analysis.rows.filter((row) => row.number === parent || row.parent === parent);
    const referenced = new Set(selected.flatMap((row) => row.blockers));
    selected = [...selected, ...analysis.rows.filter((row) => referenced.has(row.number) && !selected.includes(row))];
  }
  selected.sort((a, b) => a.number - b.number);
  const numbers = new Set(selected.map((row) => row.number));
  const lines = ["flowchart TD"];
  for (const row of selected) {
    const state =
      row.state === "CLOSED"
        ? row.reason === "COMPLETED"
          ? "completed"
          : "retired"
        : row.gates.length
          ? "blocked"
          : "open";
    lines.push(`  i${row.number}["#${row.number} ${label(row.title)}"]:::${state}`);
    lines.push(`  click i${row.number} "${row.url}"`);
  }
  const edges = new Set();
  for (const row of analysis.rows) {
    if (parent !== null && numbers.has(row.number) && numbers.has(row.parent))
      edges.add(`  i${row.parent} -. contains .-> i${row.number}`);
    for (const blocker of row.blockers) {
      const from = parent === null ? byNumber.get(blocker).root : blocker;
      const to = parent === null ? row.root : row.number;
      if (from !== to && numbers.has(from) && numbers.has(to)) edges.add(`  i${from} -->|blocks| i${to}`);
    }
  }
  lines.push(...[...edges].sort());
  lines.push(
    "  classDef completed fill:#d1fae5,color:#111827,stroke:#047857",
    "  classDef blocked fill:#fee2e2,color:#111827,stroke:#b91c1c",
    "  classDef open fill:#e0f2fe,color:#111827,stroke:#0369a1",
    "  classDef retired fill:#e5e7eb,color:#111827,stroke:#4b5563",
  );
  return lines.join("\n");
}

/**
 * @param {ReturnType<typeof analyze>} analysis
 * @param {{projectUrl?:string|null,lead?:string,reviewers?:string[],includeTimestamp?:boolean,includeGraph?:boolean,planning?:{unsized:number,unprioritized:number,invalidReady:number[]}|null}} options
 */
export function report(
  analysis,
  {
    projectUrl = null,
    lead = "Not configured",
    reviewers = [],
    includeTimestamp = true,
    includeGraph = true,
    planning = null,
  } = {},
) {
  const { totals } = analysis;
  const bullet = (row) => `- [#${row.number}](${row.url}) ${label(row.title)}`;
  return [
    "## ReLiS Next migration progress",
    `${includeTimestamp ? `Snapshot: ${analysis.generatedAt}. ` : ""}${projectUrl ? `[Project](${projectUrl}).` : "Project configuration pending."}`,
    `Project lead: ${lead}. Current reviewers: ${reviewers.join(", ") || "not configured"}. Intern membership: managed through GitHub assignees.`,
    "Target window: summer 2027. Exact release and internship dates are unconfirmed. Forecast: unavailable until representative throughput and team availability are recorded.",
    [
      "| Measure | Count |",
      "| --- | ---: |",
      `| Baseline parent issues (reported separately) | ${totals.parents} |`,
      `| Baseline open leaf issues | ${totals.openLeaf} |`,
      `| Baseline leaf issues closed as completed | ${totals.completedLeaf} |`,
      `| Closed as not planned (excluded from delivery credit) | ${totals.notPlanned} |`,
      `| Open issues outside the baseline | ${totals.outsideBaseline} |`,
      `| Blocked open baseline leaf issues, including ancestor/sequence gates | ${totals.blockedLeaf} |`,
      `| Unassigned open baseline leaf issues | ${totals.unassignedLeaf} |`,
      `| Open non-draft PRs | ${totals.reviewQueue} |`,
    ].join("\n"),
    "Closed-as-completed is GitHub state, not an independent assertion that all acceptance criteria, human review, or parity gates passed. Parent and PR counts are excluded from leaf completion counts.",
    "### Sequence-eligible candidates",
    "These are candidates for human prioritization, not authorization for an agent to start work. Ownership, sizing, acceptance criteria and explicit task selection remain required.",
    ...analysis.candidates.slice(0, 12).map(bullet),
    ...(analysis.candidates.length ? [] : ["No sequence-eligible baseline leaf issues."]),
    "### Review queue",
    ...analysis.queue
      .slice(0, 12)
      .map((pull) => `- [#${pull.number}](${pull.url}): ${pull.ageDays} days (${pull.ageBasis}).`),
    ...(analysis.queue.length ? [] : ["No open non-draft PRs."]),
    ...(includeGraph
      ? [
          "### Dependency overview",
          "Solid arrows are native blockers, aggregated to parents. Dotted arrows in feature graphs indicate containment. Colors distinguish open, blocked, completed, and retired work. Ordered child execution is a readiness gate; it is not invented as a native blocking edge.",
          "```mermaid",
          graph(analysis),
          "```",
        ]
      : []),
    "Required release evidence includes behavioral parity (#339), data reconciliation/rehearsal (#312), delivery/recovery (#44), and maintained documentation (#319). Production activation remains a separate decision.",
    ...(planning
      ? [
          `Open baseline leaves without a size: ${planning.unsized}; without a priority: ${planning.unprioritized}.`,
          ...(planning.invalidReady.length
            ? [
                `Human review required: Ready issues with unresolved gates or no owner: ${[...planning.invalidReady]
                  .sort((a, b) => a - b)
                  .map((number) => `#${number}`)
                  .join(", ")}.`,
              ]
            : []),
        ]
      : []),
  ].join("\n\n");
}
