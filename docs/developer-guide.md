# Developer guide

## Setup

Use Node.js 24 (CI) or a version supported by [package.json](../package.json),
and the declared pnpm version. Install locked dependencies from the application
root:

```sh
pnpm install --frozen-lockfile
pnpm exec playwright install chromium
```

Docker with Compose v2 and a reachable daemon are required for integration,
migration, coverage, and browser lanes. Linux CI also installs browser system
dependencies on its disposable runner. Copy [.env.example](../.env.example) to
`.env` for native local development. See [getting started](getting-started.md)
and [configuration](configuration.md).

## Workspace commands

| Command | Actual scope |
| --- | --- |
| `pnpm dev` | Build shared config, check API/web port conflicts, run app development commands |
| `pnpm build` | Build workspaces |
| `pnpm verify:static` | Documentation integrity/organization, workspace script coverage, formatting, architecture, lint, workspace/test types, both schemas, builds |
| `pnpm docs:check` | Local Markdown links, README discovery of topic docs, and context separation; no sibling checkout required |
| `pnpm quality:scripts` | Check that workspaces expose required real validation scripts |
| `pnpm format` / `pnpm format:check` | Format/check first-party TS/JS, JSON, CSS, root YAML, and workflow YAML |
| `pnpm architecture:check` | Dependency/public-export boundaries, browser/server and database ownership, runtime cycles |
| `pnpm lint` | Type-aware workspace and test lint, after config build/client generation |
| `pnpm typecheck` | Workspace and test TypeScript checks |
| `pnpm schema:check` | Validate Control/Project Prisma schemas without connecting to PostgreSQL |
| `pnpm verify` | Static checks, combined coverage, migration tests, browser tests |

Root builds and typechecks run workspaces sequentially because individual
workspace scripts can rebuild shared configuration. Parallel consumers could
otherwise read declaration files while another compiler rewrites them.
Individual workspace commands still prepare their own prerequisites.

Generated output, dependencies, verbatim fixtures, and the lockfile are excluded
from formatting. Markdown has content, structure, and local-link checks. Test lane
commands and behavior-focused authoring examples are in [testing](testing.md).
Application/package READMEs are short pointers into these shared guides; see
[API](../apps/api/README.md), [web](../apps/web/README.md), and
[tests](../tests/README.md).

## Compiler and lint compatibility

Workspace compilation retains TypeScript 7; root lint tooling uses the official
TypeScript 6 API alias while `@typescript/native` provides the root `tsc`
binary. The web workspace retains its own compiler dependency. Check the actual
versions with `pnpm exec tsc --version` and
`node -p "require('typescript').version"`. The root lint command builds shared
configuration and generates the Control client before linting, without requiring
a database connection.

Web builds default to production mode. If a local `.env` sets
`NODE_ENV=development`, set `NODE_ENV=production` in the shell for build/static
verification, or keep development-only settings in `.env.development.local`.
The web wrapper rejects an environment file that changes the selected mode;
it does not silently build using a different set of files. See
[configuration](configuration.md#environment-files-and-precedence).

Architecture checks parse static imports, re-exports, require calls, and literal
dynamic/type imports. Nonliteral imports need explicit design support. Static
checks cannot establish runtime authorization or transaction correctness. Tests
use typed promise/error handling and deterministic boundary fakes; see
[testing](testing.md).

The typed-lint regression probes replace a file's text repeatedly and run under
`CI=true` even locally. Their harness explicitly disables the parser's automatic
single-run inference so types are refreshed between snippets; production CLI
linting retains its normal optimization. See
[parser program management](https://typescript-eslint.io/packages/parser/#disallowautomaticsingleruninference).

## Branches and pull requests

Changes are delivered on a named feature branch with a PR. Review the working
tree and staged diff, and keep unrelated work out of the commit. Never push
changes directly to main or another default branch. After preserving any existing
hooks, enable this clone's versioned push guard:

```sh
git config --local core.hooksPath .githooks
```

The [guard](../.githooks/pre-push) checks current/destination branches, including
explicit protected refspecs, force/deletion attempts, mixed refs, and detached HEAD.
Hooks do not install themselves and supplement server protection. Do not bypass
them. GitHub protection depends on repository plan/permissions.

Use the [PR template](../.github/pull_request_template.md) to describe the problem,
result, acceptance evidence, actual commands/results, applicable coverage, docs,
and data/security impact. Keep PRs in draft when required verification is blocked.
Link related cross-repository changes. Creating a PR does not merge or deploy it.
Agent-specific instructions and approval records are maintained in the separate
[migration context repository](https://github.com/geodes-sms/relis_migration).

## CI and release boundaries

[Quality CI](../.github/workflows/quality.yml) runs on pushes, PRs, and manual
dispatch. Static checks and separate coverage/migration/browser lanes feed the
`Required baseline quality` aggregate job. It succeeds only when all lanes pass.
Required wrappers reject empty, failed, skipped, todo, flaky, and malformed evidence.
A workflow file alone does not configure required remote status checks.

Synthetic test reports/traces are uploaded on success/failure with three-day
retention. Do not place real research data or secrets in evidence. Local results
and hosted results must be distinguished. CI does not deploy or prove legacy
parity, backups/restores, or existing-data cutover; see [deployment](deployment.md).

## Repository tracking automation

Start with the [project tracking guide](project-tracking.md) for the generated
progress report, global diagram and feature graph index. Issue #341 and parent
comments are supplementary contextual views.

The [Project tracking workflow](../.github/workflows/project-tracking.yml) reads
native issue relationships and open PRs, reconciles the public organization
Project, and maintains App-owned graph/report comments. It runs every 30 minutes
and on supported issue/PR changes; maintainers can also dispatch it manually.
Event/scheduled runs use default-branch code; manual runs use the selected
maintainer-controlled revision. The App private key never reaches a contributor's
PR checkout. A separate job publishes verified documentation using only the
built-in token with Contents write, restricted in code to `generated-docs`.
PR metadata is relayed through a permission-free workflow and `workflow_run`;
reconciliation never consumes untrusted PR artifacts.

Maintainers configure Actions variable `RELIS_TRACKING_APP_ID`, secret
`RELIS_TRACKING_APP_PRIVATE_KEY`, and variables `RELIS_TRACKING_LEAD` and
`RELIS_TRACKING_REVIEWERS` (comma-separated usernames). Rotation replaces the
secret. Reviewer changes update the variable without changing application code.
The organization-owned App needs organization Projects write and repository
Issues write/Pull requests read. Installation tokens are short-lived and revoked
at process exit. Never paste tokens or PEM keys into logs or issues.

After saving App permission changes, approve the pending update on its installed
instance. The workflow checks actual grants before mutations and restricts each
token to this repository. If GitHub reserves visibility changes for a human admin,
set the created Project to Public once in its settings and rerun. Public visibility
and saved view/filter counts are verified before report publication.

Verification compares the actual paginated view members with native issue URLs,
including a check for unexpected or duplicate items. After an API timeout, GitHub
can retain correct stored values while omitting an item from search. The workflow
allows one controlled clear/restore of only its derived Work level and Release
baseline values for known missing items, then rereads the views. Human planning
fields remain untouched; persistent disagreement fails with missing issue numbers.

The tracking App needs no Contents, Checks or Actions permissions; workflow checkout
uses the built-in read-only GITHUB_TOKEN in the reconciliation job. GitHub may require Contents write to link
a Project to the repository's Projects tab; this optional one-time link can be
added by a maintainer in that tab. Tracking and public dashboard links work
independently of that link and do not need code-write permission. Interrupted
Project creation resumes only when GitHub identifies the creator as this App's
bot; an unmarked human Project with the same title is never adopted automatically.

From the repository root, `node tooling/tracking/run.mjs` is read-only and uses
`GITHUB_TOKEN`. It writes snapshots, Markdown and Mermaid under ignored
`artifacts/project-tracking/`. Publishing uses `--publish` and App credentials.
The initial maintainer run adds `--bootstrap`; later bootstrap retries use the
original issue-number manifest and cannot silently add new scope. Routine runs
require that milestone to exist. No production database is involved.

The workflow summary and 30-day artifact contain the current report and public
links. A tracking issue holds the current dashboard and one preserved snapshot
per Monday-based UTC week. Parent issues receive focused dependency comments.
Partial API reads, cycles and ambiguous managed resources fail the workflow;
mutations are never blindly retried. After a failure, inspect its Actions log,
correct permissions or inconsistent data, and rerun. Existing issue requirements,
human comments, native edges, sizes, priorities and target dates are preserved.
Project field changes reconcile every 30 minutes, so missed events recover automatically.

Planning policy and approval evidence stay in the separate
[tracking guide](https://github.com/geodes-sms/relis_migration/blob/main/context/project-tracking.md).

## Maintaining documentation

The root [README](../README.md) indexes the flat `docs/` guides by audience.
Keep setup, current architecture, commands, user help, and operations here; label
unimplemented capabilities clearly. Link every topic guide from that index or
another reachable guide. All authored product documentation is English, with
light/dark examples where relevant. The app remains independently buildable and
its docs checks do not need the context repository.

Keep target specifications, decision history, prompts, agent instructions, audits,
and session records exclusively in relis_migration. Link to that repository when
needed; do not generate snapshots or duplicate its context. Document current
runtime contracts in app guides, with source links rather than copied requirements.
