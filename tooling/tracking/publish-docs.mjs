import { createHash } from "node:crypto";
import { readFile, appendFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { githubClient } from "./github.mjs";
import { documentationBranch, generatedMarker } from "./documentation.mjs";

const manifestPath = ".relis-tracking.json";
const requiredPaths = ["README.md", "progress.md", "dependencies.md", "features/index.md"];
const allowedPath = (name) => requiredPaths.includes(name) || /^features\/issue-[1-9]\d*\.md$/.test(name);
const sha = (value) => {
  if (!/^[a-f\d]{40}$/.test(value ?? "")) throw new Error("Invalid GitHub Git object SHA.");
  return value;
};
const blobSha = (content) =>
  createHash("sha1")
    .update(`blob ${Buffer.byteLength(content)}\0`)
    .update(content)
    .digest("hex");

/** Validate the complete bundle before requesting credentials or writing Git objects. */
export function validateDocumentation(files) {
  if (!files || typeof files !== "object" || Array.isArray(files)) throw new Error("Invalid documentation bundle.");
  const entries = Object.entries(files).sort(([a], [b]) => a.localeCompare(b, "en"));
  if (requiredPaths.some((name) => !Object.hasOwn(files, name)) || entries.length > 2000)
    throw new Error("Incomplete or oversized documentation bundle.");
  let size = 0;
  for (const [name, content] of entries) {
    if (!allowedPath(name) || typeof content !== "string" || !content.startsWith(`${generatedMarker}\n`))
      throw new Error(`Invalid generated documentation path/content: ${name}.`);
    size += Buffer.byteLength(content);
  }
  if (size > 10 * 1024 * 1024) throw new Error("Documentation bundle exceeds 10 MiB.");
  return entries;
}

/**
 * Publish an owned documentation-only tree with a non-forced, atomic ref update.
 * An error before that final update leaves the last valid publication intact.
 */
export async function publishDocumentation(client, repository, files) {
  if (!/^[a-z\d_.-]+\/[a-z\d_.-]+$/i.test(repository)) throw new Error("Invalid publication repository.");
  const entries = validateDocumentation(files);
  const root = `/repos/${repository}`;
  const metadata = await client.request(root);
  if (
    metadata.full_name?.toLowerCase() !== repository.toLowerCase() ||
    typeof metadata.default_branch !== "string" ||
    !metadata.default_branch ||
    metadata.default_branch === documentationBranch
  )
    throw new Error("Refusing to publish documentation to the default branch or an unexpected repository.");
  const refPath = `${root}/git/refs/heads/${documentationBranch}`;
  let current;
  try {
    current = await client.request(`${root}/git/ref/heads/${documentationBranch}`);
  } catch (error) {
    if (error.status !== 404) throw error;
  }
  if (current && current.ref !== `refs/heads/${documentationBranch}`) throw new Error("Unexpected publication ref.");
  const hashes = Object.fromEntries(entries.map(([name, content]) => [name, blobSha(content)]));
  const manifest = JSON.stringify({ version: 1, repository, files: hashes }, null, 2) + "\n";
  if (current) {
    const commit = await client.request(`${root}/git/commits/${sha(current.object?.sha)}`);
    const tree = await client.request(`${root}/git/trees/${sha(commit.tree?.sha)}?recursive=1`);
    if (tree.truncated !== false || !Array.isArray(tree.tree)) throw new Error("Incomplete publication tree.");
    const ownedManifest = tree.tree.find((entry) => entry.path === manifestPath && entry.type === "blob");
    if (!ownedManifest) throw new Error("Unmanaged generated-docs branch; refusing to overwrite it.");
    const stored = await client.request(`${root}/git/blobs/${sha(ownedManifest.sha)}`);
    if (stored.encoding !== "base64" || typeof stored.content !== "string")
      throw new Error("Invalid publication manifest.");
    const previous = JSON.parse(Buffer.from(stored.content, "base64").toString("utf8"));
    if (
      previous.version !== 1 ||
      previous.repository !== repository ||
      !previous.files ||
      Array.isArray(previous.files)
    )
      throw new Error("Invalid publication ownership manifest.");
    const previousEntries = Object.entries(previous.files);
    if (
      requiredPaths.some((name) => !Object.hasOwn(previous.files, name)) ||
      previousEntries.some(([name, hash]) => !allowedPath(name) || !/^[a-f\d]{40}$/.test(hash))
    )
      throw new Error("Invalid managed publication paths.");
    const blobs = tree.tree.filter((entry) => entry.type === "blob");
    if (
      blobs.length !== previousEntries.length + 1 ||
      tree.tree.some((entry) => entry.type !== "blob" && !(entry.type === "tree" && entry.path === "features")) ||
      blobs.some(
        (entry) => entry.mode !== "100644" || (entry.path !== manifestPath && previous.files[entry.path] !== entry.sha),
      )
    )
      throw new Error("Publication branch contains unmanaged or modified files; refusing to overwrite them.");
    if (entries.length === previousEntries.length && entries.every(([name]) => hashes[name] === previous.files[name]))
      return { changed: false, commit: current.object.sha, branch: documentationBranch };
  }
  // A new root tree contains only generated documentation, never application code.
  const tree = await client.request(`${root}/git/trees`, {
    method: "POST",
    body: {
      tree: [...entries, [manifestPath, manifest]].map(([name, content]) => ({
        path: name,
        mode: "100644",
        type: "blob",
        content,
      })),
    },
  });
  const commit = await client.request(`${root}/git/commits`, {
    method: "POST",
    body: {
      message: "Update generated delivery tracking",
      tree: sha(tree.sha),
      parents: current ? [current.object.sha] : [],
      author: { name: "github-actions[bot]", email: "41898282+github-actions[bot]@users.noreply.github.com" },
    },
  });
  // Never force, retry an unknown mutation outcome, or write any other branch.
  if (current) await client.request(refPath, { method: "PATCH", body: { sha: sha(commit.sha), force: false } });
  else
    await client.request(`${root}/git/refs`, {
      method: "POST",
      body: { ref: `refs/heads/${documentationBranch}`, sha: sha(commit.sha) },
    });
  return { changed: true, commit: commit.sha, branch: documentationBranch };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    if (process.env.GITHUB_ACTIONS !== "true")
      throw new Error("Documentation publication runs only in GitHub Actions.");
    const files = JSON.parse(await readFile("artifacts/project-tracking/documentation.json", "utf8"));
    const result = await publishDocumentation(
      githubClient(process.env.GITHUB_TOKEN),
      process.env.GITHUB_REPOSITORY,
      files,
    );
    console.log(JSON.stringify(result));
    if (process.env.GITHUB_STEP_SUMMARY)
      await appendFile(
        process.env.GITHUB_STEP_SUMMARY,
        `\n[Published tracking documentation](https://github.com/${process.env.GITHUB_REPOSITORY}/blob/${documentationBranch}/README.md)\n\n${result.changed ? "Published meaningful content changes." : "Content unchanged; no commit created."}\n`,
      );
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
