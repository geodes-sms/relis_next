import { builtinModules } from "node:module";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const slash = (value) => value.replaceAll("\\", "/");
const ignored = new Set(["node_modules", "dist", ".next", "generated", "coverage"]);
const codeFile = /\.(?:[cm]?[jt]s|[jt]sx)$/;
const nodeModules = new Set(builtinModules.flatMap((name) => [name, `node:${name}`]));

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const groups = await Promise.all(
    entries
      .filter((entry) => !ignored.has(entry.name))
      .map(async (entry) => {
        const target = path.join(directory, entry.name);
        if (entry.isDirectory()) return walk(target);
        return entry.isFile() && codeFile.test(entry.name) && !entry.name.endsWith(".d.ts") ? [target] : [];
      }),
  );
  return groups.flat();
}

/** Inspect actual syntax, including re-exports, type imports, require, and dynamic imports. */
function dependencies(source) {
  const imports = [];
  function record(node, specifier, typeOnly = false) {
    imports.push({ specifier: specifier && ts.isStringLiteralLike(specifier) ? specifier.text : null, node, typeOnly });
  }
  function visit(node) {
    if (ts.isImportDeclaration(node)) {
      const clause = node.importClause;
      const names = clause?.namedBindings;
      const typeOnly =
        clause?.isTypeOnly ||
        (!clause?.name &&
          names &&
          ts.isNamedImports(names) &&
          names.elements.length > 0 &&
          names.elements.every((item) => item.isTypeOnly));
      record(node, node.moduleSpecifier, Boolean(typeOnly));
    } else if (ts.isExportDeclaration(node) && node.moduleSpecifier) {
      const names = node.exportClause;
      const typeOnly =
        node.isTypeOnly ||
        (names &&
          ts.isNamedExports(names) &&
          names.elements.length > 0 &&
          names.elements.every((item) => item.isTypeOnly));
      record(node, node.moduleSpecifier, Boolean(typeOnly));
    } else if (ts.isImportTypeNode(node) && ts.isLiteralTypeNode(node.argument)) {
      record(node, node.argument.literal, true);
    } else if (
      ts.isCallExpression(node) &&
      (node.expression.kind === ts.SyntaxKind.ImportKeyword ||
        (ts.isIdentifier(node.expression) && node.expression.text === "require"))
    ) {
      record(node, node.arguments[0]);
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
  return imports;
}

/** Check concrete dependency direction and selected ownership contracts, without claiming runtime authorization proof. */
export async function checkArchitecture(root) {
  root = path.resolve(root);
  const workspaces = [];
  for (const kind of ["apps", "packages"]) {
    for (const entry of await readdir(path.join(root, kind), { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const directory = path.join(root, kind, entry.name);
      const manifest = JSON.parse(await readFile(path.join(directory, "package.json"), "utf8"));
      workspaces.push({ kind, directory, name: manifest.name, manifest });
    }
  }
  const files = (await Promise.all(workspaces.map((workspace) => walk(workspace.directory)))).flat().sort();
  const fileSet = new Set(files.map(slash));
  const owner = (file) => workspaces.find((workspace) => file.startsWith(`${workspace.directory}${path.sep}`));
  const relative = (file) => slash(path.relative(root, file));
  const findings = [];
  const edges = new Map();
  const configCache = new Map();
  const serverFiles = new Set();
  function add(file, line, rule, message) {
    findings.push({ file: relative(file), line, rule, message });
  }
  function resolveFile(candidate) {
    const base = candidate.replace(/\.(?:[cm]?js|jsx)$/, "");
    return [
      candidate,
      ...[".ts", ".tsx", ".mts", ".js", ".mjs"].map((ext) => base + ext),
      ...["index.ts", "index.tsx", "index.js"].map((name) => path.join(candidate, name)),
    ].find((file) => fileSet.has(slash(file)));
  }
  const httpPresentation = (file) =>
    /^apps\/api\/src\/app\.ts$/.test(file) || /apps\/(?:api|web)\/src\/.*(?:routes?|controller)(?:\.ts|\/)/.test(file);
  function resolveImport(specifier, file, workspace) {
    if (specifier.startsWith(".")) return resolveFile(path.resolve(path.dirname(file), specifier));
    if (specifier.startsWith("@/") && relative(file).startsWith("apps/web/"))
      return resolveFile(path.join(workspace.directory, "src", specifier.slice(2)));
    // Honor additional TS path aliases rather than letting aliases bypass workspace ownership.
    const config = ts.findConfigFile(path.dirname(file), ts.sys.fileExists);
    if (config) {
      if (!configCache.has(config)) {
        const json = ts.readConfigFile(config, ts.sys.readFile);
        configCache.set(config, ts.parseJsonConfigFileContent(json.config, ts.sys, path.dirname(config)));
      }
      const parsed = configCache.get(config);
      const resolved = ts.resolveModuleName(specifier, file, parsed.options, ts.sys).resolvedModule?.resolvedFileName;
      if (resolved && fileSet.has(slash(resolved))) return path.normalize(resolved);
    }
    const target = workspaces.find((item) => specifier === item.name || specifier.startsWith(`${item.name}/`));
    if (!target) return;
    const key = specifier === target.name ? "." : `.${specifier.slice(target.name.length)}`;
    const value = target.manifest.exports?.[key];
    const exported = typeof value === "string" ? value : (value?.default ?? value?.types);
    return typeof exported === "string"
      ? resolveFile(path.join(target.directory, exported.replace("./dist/", "./src/").replace(/\.d\.ts$/, ".ts")))
      : undefined;
  }
  for (const workspace of workspaces) {
    for (const dependency of Object.keys(workspace.manifest.dependencies ?? {})) {
      const target = workspaces.find((item) => item.name === dependency);
      if (target?.kind === "apps" || dependency === "@relis/test-utils")
        add(
          path.join(workspace.directory, "package.json"),
          1,
          "workspace-dependency",
          `Production dependencies cannot include ${dependency}.`,
        );
    }
  }
  for (const file of files) {
    const from = relative(file);
    const workspace = owner(file);
    const isSource = from.includes("/src/");
    const web = from.startsWith("apps/web/src/");
    const source = ts.createSourceFile(file, await readFile(file, "utf8"), ts.ScriptTarget.Latest, true);
    const outgoing = [];
    for (const dependency of dependencies(source)) {
      const { specifier, node, typeOnly } = dependency;
      const line = source.getLineAndCharacterOfPosition(node.getStart()).line + 1;
      if (specifier === null) {
        add(file, line, "literal-import", "Use literal module paths so dependencies remain reviewable.");
        continue;
      }
      const to = resolveImport(specifier, file, workspace);
      const relativeTarget = specifier.startsWith(".") ? path.resolve(path.dirname(file), specifier) : undefined;
      const target = to
        ? owner(to)
        : relativeTarget
          ? owner(relativeTarget)
          : workspaces.find((item) => specifier === item.name || specifier.startsWith(`${item.name}/`));
      const targetPath = to ? relative(to) : relativeTarget ? relative(relativeTarget) : specifier;
      if (target && target !== workspace) {
        if (target.kind === "apps")
          add(file, line, "application-boundary", "Applications cannot be imported by another workspace.");
        const key =
          specifier === target.name
            ? "."
            : specifier.startsWith(`${target.name}/`)
              ? `.${specifier.slice(target.name.length)}`
              : null;
        if (!key || !Object.hasOwn(target.manifest.exports ?? {}, key))
          add(file, line, "public-exports", `Use declared public exports of ${target.name}.`);
      }
      if (isSource && workspace.name !== "@relis/test-utils" && target?.name === "@relis/test-utils")
        add(file, line, "test-only", "Production source cannot import test helpers.");
      if (
        nodeModules.has(specifier) ||
        /^(@prisma\/|pg(?:\/|$)|server-only$)/.test(specifier) ||
        target?.name === "@relis/database"
      )
        serverFiles.add(file);
      if (
        web &&
        (nodeModules.has(specifier) ||
          /^(@prisma\/|pg(?:\/|$)|server-only$)/.test(specifier) ||
          target?.name === "@relis/database" ||
          (target?.name === "@relis/config" && specifier !== "@relis/config/public"))
      )
        add(
          file,
          line,
          "web-server-boundary",
          "Web source may use public configuration/contracts, never server configuration or database APIs.",
        );
      if (isSource && workspace.name !== "@relis/database" && /^(@prisma\/|pg(?:\/|$))/.test(specifier))
        add(file, line, "database-owner", "Prisma and PostgreSQL belong to packages/database.");
      if (/packages\/(config|contracts)\/src\//.test(from) && target?.name === "@relis/database")
        add(file, line, "foundation-direction", "Config/contracts cannot depend on persistence.");
      if (/apps\/(api|worker)\/src\/platform\//.test(from) && /\/src\/(modules|jobs)\//.test(targetPath))
        add(file, line, "platform-direction", "Platform services cannot depend on application features.");
      if (from.startsWith("apps/web/src/shared/") && /apps\/web\/src\/(features|app)\//.test(targetPath))
        add(file, line, "shared-direction", "Shared UI cannot depend on features or routes.");
      if (httpPresentation(from) && target?.name === "@relis/database")
        add(file, line, "http-persistence", "HTTP presentation receives use cases; it must not construct persistence.");
      const control = /^packages\/database\/src\/(?:control(?:[/.-])|repositories\/)/.test(from);
      const project = /^packages\/database\/src\/project(?:[/.-])/.test(from);
      if (
        (control && /(?:generated\/project-client|src\/project[/.-])/.test(targetPath)) ||
        (project && /(?:generated\/control-client|src\/(?:control[/.-]|repositories\/))/.test(targetPath))
      )
        add(
          file,
          line,
          "database-target",
          "Control and Project persistence must not import each other's clients or repositories.",
        );
      if (to && !typeOnly) outgoing.push(to);
    }
    function checkTransactions(node) {
      const envObject = (expression) =>
        (ts.isPropertyAccessExpression(expression) &&
          ts.isIdentifier(expression.expression) &&
          expression.expression.text === "process" &&
          expression.name.text === "env") ||
        (ts.isElementAccessExpression(expression) &&
          ts.isIdentifier(expression.expression) &&
          expression.expression.text === "process" &&
          expression.argumentExpression &&
          ts.isStringLiteralLike(expression.argumentExpression) &&
          expression.argumentExpression.text === "env");
      if ((ts.isPropertyAccessExpression(node) || ts.isElementAccessExpression(node)) && envObject(node)) {
        const parent = node.parent;
        const key = ts.isPropertyAccessExpression(parent)
          ? parent.name.text
          : ts.isElementAccessExpression(parent) &&
              parent.argumentExpression &&
              ts.isStringLiteralLike(parent.argumentExpression)
            ? parent.argumentExpression.text
            : undefined;
        if (!key || (key !== "NODE_ENV" && !key.startsWith("NEXT_PUBLIC_"))) {
          serverFiles.add(file);
          if (web)
            add(
              file,
              source.getLineAndCharacterOfPosition(node.getStart()).line + 1,
              "browser-environment",
              "Web source may read only explicit NEXT_PUBLIC_* configuration or NODE_ENV.",
            );
        }
      }
      if (
        ts.isCallExpression(node) &&
        ts.isPropertyAccessExpression(node.expression) &&
        node.expression.name.text === "$transaction" &&
        httpPresentation(from)
      )
        add(
          file,
          source.getLineAndCharacterOfPosition(node.getStart()).line + 1,
          "transaction-owner",
          "Services/workflows own transactions, not HTTP presentation.",
        );
      ts.forEachChild(node, checkTransactions);
    }
    checkTransactions(source);
    edges.set(file, outgoing);
  }
  const visited = new Set();
  const active = new Set();
  const stack = [];
  function visit(file) {
    if (active.has(file)) {
      add(file, 1, "runtime-cycle", [...stack.slice(stack.indexOf(file)), file].map(relative).join(" -> "));
      return;
    }
    if (visited.has(file)) return;
    active.add(file);
    stack.push(file);
    for (const next of edges.get(file) ?? []) visit(next);
    stack.pop();
    active.delete(file);
    visited.add(file);
  }
  for (const file of files) visit(file);
  for (const file of files.filter((entry) => relative(entry).startsWith("apps/web/src/"))) {
    const seen = new Set();
    function checkBrowserGraph(current) {
      if (seen.has(current)) return;
      seen.add(current);
      if (current !== file && serverFiles.has(current))
        add(file, 1, "web-transitive", `Browser dependency reaches server code: ${relative(current)}.`);
      for (const next of edges.get(current) ?? []) checkBrowserGraph(next);
    }
    checkBrowserGraph(file);
  }
  return { files: files.length, findings };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const result = await checkArchitecture(fileURLToPath(new URL("../../", import.meta.url)));
  for (const finding of result.findings)
    console.error(`${finding.file}:${finding.line} [${finding.rule}] ${finding.message}`);
  if (result.findings.length) process.exitCode = 1;
  else console.log(`Architecture contracts passed for ${result.files} source/configuration files.`);
}
