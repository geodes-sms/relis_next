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

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const root = path.resolve(process.argv[2] ?? path.join(path.dirname(fileURLToPath(import.meta.url)), "../.."));
    const files = execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard", "-z"], {
      cwd: root,
      encoding: "utf8",
    })
      .split("\0")
      .filter(isMaintainedDocument);
    const failures = [];
    for (const file of files) {
      // Git still lists staged deletions in the index; skip absent deleted files.
      let content;
      try {
        content = await readFile(path.join(root, file), "utf8");
      } catch (error) {
        if (error.code === "ENOENT") continue;
        throw error;
      }
      for (const link of localLinks(content)) {
        try {
          await access(path.resolve(root, path.dirname(file), link));
        } catch {
          failures.push(`${file}: ${link}`);
        }
      }
    }
    if (failures.length) throw new Error(`Broken local documentation links:\n${failures.join("\n")}`);
    console.log(
      `Local links checked in ${files.length} maintained Markdown documents. Verbatim session archives are preserved; remote URLs/anchors require content review.`,
    );
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
