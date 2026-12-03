import { mkdir, writeFile, appendFile } from "node:fs/promises";
import { collect, githubClient, installationClient, validatePermissions } from "./github.mjs";
import { analyze, graph, report } from "./model.mjs";
import { baseline, configureProject, syncItems, publish, verifyProject } from "./project.mjs";
import { documentation } from "./documentation.mjs";

const flags = new Set(process.argv.slice(2));
if (
  [...flags].some((flag) => !["--publish", "--bootstrap"].includes(flag)) ||
  (flags.has("--bootstrap") && !flags.has("--publish"))
)
  throw new Error("Usage: node tooling/tracking/run.mjs [--publish [--bootstrap]]");
const repository = process.env.GITHUB_REPOSITORY ?? "geodes-sms/relis_next";
if (!/^[a-z\d_.-]+\/[a-z\d_.-]+$/i.test(repository)) throw new Error("Invalid repository.");
let client;
try {
  client = flags.has("--publish")
    ? await installationClient({
        appId: process.env.RELIS_TRACKING_APP_ID,
        privateKey: process.env.RELIS_TRACKING_APP_PRIVATE_KEY,
        owner: repository.split("/")[0],
        repository: repository.split("/")[1],
      })
    : githubClient(process.env.GITHUB_TOKEN);
  if (flags.has("--publish")) {
    console.log(
      JSON.stringify({
        trackingApp: client.appSlug,
        owner: client.appOwner,
        installation: client.installationUrl,
        requestedPermissions: client.requestedPermissions,
        grantedPermissions: client.installationPermissions,
      }),
    );
    validatePermissions(client.installationPermissions);
  }
  const snapshot = await collect(client, repository);
  // Validate the entire source graph before any Project/issue mutations.
  analyze(snapshot);
  const roles = {
    lead: process.env.RELIS_TRACKING_LEAD ?? "Not configured",
    reviewers: (process.env.RELIS_TRACKING_REVIEWERS ?? "")
      .split(",")
      .map((name) => name.trim())
      .filter(Boolean),
  };
  let result;
  if (flags.has("--publish")) {
    if (!roles.lead || roles.lead === "Not configured")
      throw new Error("Configure RELIS_TRACKING_LEAD before publishing.");
    const project = await configureProject(client, repository);
    const milestone = await baseline(client, snapshot, flags.has("--bootstrap"));
    const analysis = analyze(snapshot, { milestone: milestone.number });
    const items = await syncItems(client, project, analysis, snapshot.pulls);
    const verification = await verifyProject(client, project, analysis);
    result = await publish(client, snapshot, project, milestone, roles, items);
    result.verification = verification;
  } else {
    const analysis = analyze(snapshot);
    result = { analysis, markdown: report(analysis, roles), mode: "read-only; no fixed milestone filter" };
  }
  await mkdir("artifacts/project-tracking", { recursive: true });
  await writeFile("artifacts/project-tracking/snapshot.json", JSON.stringify(snapshot, null, 2));
  await writeFile("artifacts/project-tracking/result.json", JSON.stringify(result, null, 2));
  await writeFile("artifacts/project-tracking/report.md", result.markdown);
  await writeFile("artifacts/project-tracking/dependencies.mmd", graph(result.analysis));
  if (flags.has("--publish")) {
    const files = documentation(result, roles);
    await writeFile("artifacts/project-tracking/documentation.json", JSON.stringify(files, null, 2));
    for (const [path, content] of Object.entries(files)) {
      const target = `artifacts/project-tracking/documentation/${path}`;
      await mkdir(target.slice(0, target.lastIndexOf("/")), { recursive: true });
      await writeFile(target, content);
    }
  }
  if (process.env.GITHUB_STEP_SUMMARY)
    await appendFile(
      process.env.GITHUB_STEP_SUMMARY,
      `${result.hubUrl ? `[Dashboard](${result.hubUrl})\n\n` : ""}${result.markdown}\n`,
    );
  console.log(
    JSON.stringify({
      project: result.projectUrl,
      dashboard: result.hubUrl,
      totals: result.analysis.totals,
      candidates: result.analysis.candidates.map((row) => row.number),
    }),
  );
} finally {
  if (client?.revoke) await client.revoke();
}
