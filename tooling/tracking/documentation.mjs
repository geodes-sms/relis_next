import { graph, report } from "./model.mjs";

export const generatedMarker = "<!-- relis-tracking:generated-docs:v1 -->";
export const documentationBranch = "generated-docs";
const markdownText = (value) =>
  String(value)
    .replace(/[\\`*_{}[\]()<>#|]/g, "\\$&")
    .replace(/[\r\n]/g, " ");
export const documentationUrl = (repository) => `https://github.com/${repository}/blob/main/docs/project-tracking.md`;

/** Render only derived state. Snapshot times and API ordering cannot create commits. */
export function documentation(result, roles) {
  const { analysis, projectUrl, hubUrl } = result;
  if (!result.verification?.public || result.verification.views !== 5 || !analysis?.milestone)
    throw new Error("Documentation requires a verified public tracking reconciliation and fixed baseline.");
  const header = (title, navigation) =>
    `${generatedMarker}\n# ${title}\n\nAutomatically maintained from native GitHub issues and pull requests. Do not edit generated files.\n\n${navigation}\n\n`;
  const navigation = `[Tracking guide](${documentationUrl(analysis.repository)}) · [Overview](README.md) · [Progress](progress.md) · [Global graph](dependencies.md) · [Feature index](features/index.md)`;
  const files = {
    "README.md":
      header("ReLiS Next delivery tracking", navigation) +
      `Use the [current progress report](progress.md), [global dependency graph](dependencies.md), and [feature graph index](features/index.md).\n\n[Public Project](${projectUrl}) · [Supplementary issue dashboard](${hubUrl})\n\nGitHub issues own scope and relationships. New issues are tracked without automatically entering the V1 baseline. Dependency eligibility does not authorize Ready or implementation.\n\nContent changes are recorded in this branch's commit history; generation timestamps do not produce commits. Failed reconciliation retains the last valid publication. Consult [workflow runs](https://github.com/${analysis.repository}/actions/workflows/project-tracking.yml) to check freshness.\n`,
    "progress.md":
      header("Migration progress", navigation) +
      report(analysis, { ...roles, projectUrl, planning: result, includeTimestamp: false, includeGraph: false }) +
      "\n",
    "dependencies.md":
      header("Global dependency graph", navigation) +
      "Solid arrows are native blockers aggregated to top-level features. Feature pages show dotted containment edges. Ordered child execution and inherited prerequisites remain readiness gates.\n\n```mermaid\n" +
      graph(analysis) +
      "\n```\n",
  };
  const parents = analysis.rows.filter((row) => !row.leaf).sort((a, b) => a.number - b.number);
  files["features/index.md"] =
    header(
      "Feature dependency graphs",
      "[Overview](../README.md) · [Global graph](../dependencies.md) · [Progress](../progress.md)",
    ) +
    "| Feature | Graph | Release scope |\n| --- | --- | --- |\n" +
    parents
      .map(
        (row) =>
          `| [#${row.number}](${row.url}) ${markdownText(row.title)} | [Diagram](issue-${row.number}.md) | ${row.inBaseline ? "V1" : "Outside V1"} |`,
      )
      .join("\n") +
    "\n";
  for (const row of parents) {
    files[`features/issue-${row.number}.md`] =
      header(
        `Feature #${row.number}: ${markdownText(row.title)}`,
        "[Feature index](index.md) · [Overview](../README.md) · [Progress](../progress.md)",
      ) +
      `[Source issue](${row.url}). Solid edges block work; dotted edges contain children. Ordered execution is a readiness gate, not an invented blocking edge.\n\n\`\`\`mermaid\n${graph(analysis, row.number)}\n\`\`\`\n`;
  }
  return Object.fromEntries(Object.entries(files).sort(([a], [b]) => a.localeCompare(b, "en")));
}
