import { execFileSync } from "node:child_process";
import { readFile, access } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

/** Resolve local Markdown links; fenced code/examples and remote links are not local files. */
export function localLinks(markdown) {
  const text = markdown.replace(/^```[^\n]*\n[\s\S]*?^```\s*$/gm, "");
  return [...text.matchAll(/!?\[[^\]\n]*\]\((<[^>]+>|[^\s)]+)(?:\s+"[^"]*")?\)/g)]
    .map((match) => match[1].replace(/^<|>$/g, ""))
    .filter((href) => href && !href.startsWith("#") && !/^[a-z][a-z\d+.-]*:/i.test(href))
    .map((href) => decodeURIComponent(href.split(/[?#]/)[0]));
}

export function isMaintainedDocument(file) {
  return file.endsWith(".md") && !/^(claude-sessions|codex-sessions)\//.test(file);
}

/** The application ships current guides; agent/migration context has a separate owner. */
export function validateApplicationDocs(documents, files) {
  const failures = [];
  for (const file of files) {
    if (
      /(^|\/)(AGENTS\.md|CLAUDE\.md|engineering-guide\.md|testing-policy\.md|project-structure\.md|decisions\.md|stack\.yml)$/i.test(
        file,
      ) ||
      /^(context|prompts|codex-sessions|claude-sessions|\.claude|\.codex)\//i.test(file) ||
      /^docs\/(engineering|adr|feature-map|migration-notes|architecture)\//i.test(file)
    )
      failures.push(`${file}: agent/migration context belongs in relis_migration`);
  }
  if (!documents.has("README.md")) failures.push("README.md: missing application documentation index");
  const edges = new Map();
  for (const [file, content] of documents) {
    const targets = localLinks(content).map((link) => {
      const normalized = link.replaceAll("\\", "/");
      return path.posix.isAbsolute(normalized)
        ? normalized
        : path.posix.normalize(path.posix.join(path.posix.dirname(file), normalized));
    });
    for (const target of targets) {
      if (target === ".." || target.startsWith("../") || path.posix.isAbsolute(target) || /^[a-z]:/i.test(target))
        failures.push(`${file}: local link ${target} requires an external checkout; use a repository URL`);
    }
    edges.set(
      file,
      targets.filter((target) => documents.has(target)),
    );
  }
  const reachable = new Set();
  const queue = ["README.md"];
  while (queue.length) {
    const file = queue.shift();
    if (reachable.has(file)) continue;
    reachable.add(file);
    queue.push(...(edges.get(file) ?? []));
  }
  for (const file of documents.keys()) {
    if (file.startsWith("docs/") && !reachable.has(file))
      failures.push(`${file}: topic guide is not reachable from README.md`);
  }
  return failures;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const root = path.resolve(process.argv[2] ?? path.join(path.dirname(fileURLToPath(import.meta.url)), "../.."));
    const files = execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard", "-z"], {
      cwd: root,
      encoding: "utf8",
    })
      .split("\0")
      .filter(Boolean);
    const failures = [];
    const existingFiles = [];
    const documents = new Map();
    for (const file of new Set(files)) {
      // Git still lists staged deletions in the index; skip absent deleted files.
      try {
        await access(path.join(root, file));
      } catch (error) {
        if (error.code === "ENOENT") continue;
        throw error;
      }
      existingFiles.push(file);
      if (!isMaintainedDocument(file)) continue;
      const content = await readFile(path.join(root, file), "utf8");
      documents.set(file, content);
      for (const link of localLinks(content)) {
        try {
          await access(path.resolve(root, path.dirname(file), link));
        } catch {
          failures.push(`${file}: ${link}`);
        }
      }
    }
    const manifestPath = path.join(root, "package.json");
    try {
      const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
      if (manifest.name === "relis-next") failures.push(...validateApplicationDocs(documents, existingFiles));
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
    }
    if (failures.length) throw new Error(`Documentation checks failed:\n${failures.join("\n")}`);
    console.log(
      `Checked ${documents.size} maintained Markdown documents. Application organization/separation checked when applicable. Verbatim session archives are preserved; remote URLs/anchors require content review.`,
    );
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
