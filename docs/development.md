# Development and baseline quality gates

## Setup and context

Use Node.js 24 (CI) or a version supported by package.json, pnpm from its
packageManager field, a reachable Docker daemon with Compose v2, and the Playwright
Chromium binary. From the application root:

```sh
pnpm install --frozen-lockfile
pnpm exec playwright install chromium
pnpm verify
```

Dependency and test-browser installation are part of authorized local verification.
Linux CI installs browser system dependencies on its disposable runner. Application
tests provision isolated resources and clean up only resources they own. Never use
production databases, broad Docker prune commands, or unspecified database URLs.

Read [AGENTS.md](../AGENTS.md), the [engineering context](engineering/README.md),
and [decision register](engineering/decisions.md). Canonical shared guidance stays in
the separate sibling relis_migration/context repository. After editing it:

```sh
node tooling/scripts/context-bundle.mjs --source ../relis_migration/context
node tooling/scripts/context-bundle.mjs --check --source ../relis_migration/context
```

Commit/review the canonical change and generated snapshot together when commits are
authorized. The manifest hashes exact source bytes. `pnpm context:check` detects
snapshot tampering/incompleteness without requiring the other checkout; comparison
with `--source` is needed to establish freshness against available canonical content.

## Compiler and lint compatibility

Workspace compilers retain TypeScript 7. Root lint tooling uses the TypeScript 6
programmatic API through the official @typescript/typescript6 alias, while the
@typescript/native alias retains the root TypeScript 7 tsc binary. This follows
[Microsoft's side-by-side guidance](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/).
Verify with pnpm exec tsc --version and node -p "require('typescript').version".
The web workspace retains its existing compiler dependency. No lint rule is disabled
to bypass the compiler API incompatibility.

## Commands and guarantees

| Command | Actual scope |
| --- | --- |
| `pnpm verify:static` | Context manifest, local Markdown links, explicit workspace script coverage, lint, workspace and test type checks, both Prisma schema validations, builds |
| `pnpm test:unit` | Pure logic and quality-tool contracts under tests/unit |
| `pnpm test:integration` | Existing root integration suites, including process startup, real disposable Compose, and typed Control repositories |
| `pnpm test:coverage` | Combined unit/integration tests with all runtime sources included; at least 90% each for statements, branches, functions, and lines |
| `pnpm test:migration` | Existing Control schema application/client/constraint checks against disposable PostgreSQL |
| `pnpm test:e2e` | Current browser-issued connectivity journey through the Compose proxy |
| `pnpm test` | Combined coverage and migration lanes |
| `pnpm verify` | Static checks followed by coverage (unit + integration), migration, and browser lanes |

Each required test command removes its old report, runs the real test process,
propagates nonzero exits, and validates machine-readable evidence. Empty, malformed,
failed, skipped, todo, or flaky required results fail the command. A missing Docker
daemon may make existing tests skip internally, but the required gate still fails.
Root discovery runs tests once; packages do not carry empty placeholder test scripts.

For focused debugging, invoke Vitest or Playwright directly with the appropriate
configuration/file filter. Such runs are partial evidence and do not replace the
required command. Schema validation does not connect to a database and is separate
from the real PostgreSQL migration lane.

## Required coverage

[ENG-006](engineering/decisions.md) sets a minimum of **90% each** for statements,
branches, functions, and lines. The global thresholds live in
[the shared policy](../tooling/coverage-policy.mjs); they may increase later and
must never be reduced to fit current results. Automatic updates are disabled.
[Vitest coverage configuration](../vitest.coverage.config.ts) includes every
handwritten runtime TS/TSX and JavaScript source under apps/*/src/ and
packages/*/src/, including entry points and unimported files. Declarations have no
executable behavior. Generated clients/build output, dependencies, fixtures, tests,
and tooling outside runtime src/ are outside this denominator. Do not hide runtime
files or add coverage ignore hints to pass the gate.

The required wrapper clears its owned old reports, validates executed tests,
rejects missing source entries/empty/invalid counts, and compares raw ratios to
the floor. Reports live under artifacts/coverage/ (HTML index, JSON summary,
detailed JSON, LCOV); CI uploads these synthetic artifacts on success or failure
with three-day retention. Use individual file reports to improve changed behavior
even when the aggregate is above 90%. Coverage complements acceptance and failure
tests; it does not prove that assertions are meaningful.

Unit and integration projects retain their separate network guards in the combined
run. Parent Vitest coverage does not automatically instrument child processes,
Docker applications, or Playwright. Direct behavior tests measure handwritten
modules; real PostgreSQL/process/browser tests continue proving those boundaries.
Node tests and React/Next tests have separate TypeScript projects so Next's ambient
environment declarations do not invalidate intentionally missing/invalid Node
configuration fixtures. Both projects are checked by `pnpm typecheck:tests`.
See [Vitest's coverage guidance](https://vitest.dev/guide/coverage).

## CI and remaining release work

### Branches and pull requests

ENG-007 requires named feature branches and a PR at the end of authorized
implementation, including documentation changes. Codex defaults to codex/ branch
names. Review the working tree and staged diff; commit only selected work. Never
automatically push to main, master, or another default branch, including explicit
refspecs, force pushes, and deletion. Do not merge, enable auto-merge, or deploy
without separate authorization.

After checking for existing hooks, enable the versioned local safeguard:

```sh
git config --local core.hooksPath .githooks
```

Preserve existing hooks rather than silently replacing them. The
[pre-push guard](../.githooks/pre-push) checks the current branch and every remote
destination, including HEAD:main and mixed-ref pushes. Never bypass it with
--no-verify or hook-path overrides. Git hooks do not install themselves in fresh
clones; run setup in each clone. Local safeguards supplement GitHub PR protection;
they cannot enforce remote policy for clients that do not use them.

Use the [PR template](../.github/pull_request_template.md) for scope, criterion/test
traceability, actual verification and four-metric coverage, English/light/dark UI
evidence, documentation, data/security impact, and recovery. Mark inapplicable
sections with reasons. Create or update a draft PR while required checks are
blocked, recording failed/skipped checks truthfully. Link canonical-context and
application PRs and their merge dependency. Finish with the PR URL and validation
status; publishing a branch alone is not the delivery endpoint.

GitHub can require PRs on the default branch when the repository's plan and
permissions support protection. Report unavailable server protection explicitly;
do not change repository visibility or purchase a plan to work around it.
References: [Git pre-push semantics](https://git-scm.com/docs/githooks#_pre_push)
and [GitHub protected branches](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches).

### Baseline CI and future release gates

[Quality workflow](../.github/workflows/quality.yml) runs the same commands on push,
pull request, or manual dispatch. Its final `Required baseline quality` job succeeds
only when all lanes succeed. Repository maintainers can require that check in branch
protection; adding a workflow does not itself configure remote branch protection.
Failure artifacts contain synthetic test reports/traces only and expire after three
days. Do not put credentials or real review data into fixtures or diagnostics.

This baseline implements the runnable portion of issue #295. It does not complete
the whole CI/CD parent: full legacy parity, production release ordering, project
template publication, backup/restore rehearsal, and existing-data cutover still need
their selected issues and actual evidence. No placeholder success jobs represent
those future capabilities. Hosted CI results are separate from local verification;
no workflow run is claimed until the change is published and that run is observed.

## Formatting, architecture, and typed lint

`pnpm format` formats first-party TypeScript/JavaScript, JSON, CSS, root YAML, and
workflow files. `pnpm format:check` enforces the same scope in `pnpm verify:static`
and CI. Generated clients/builds, verbatim fixtures, the lockfile, and exact
canonical context snapshots are excluded. Markdown has content/link checks.

`pnpm architecture:check` parses imports, re-exports, require calls, and literal
dynamic/type imports. It checks workspace direction/public exports, test-only
packages, browser/server dependencies (including reachable shared modules),
platform/shared layering, HTTP transaction ownership, Control/Project client
separation, and runtime dependency cycles. Type-only cycles do not create runtime
cycles. Nonliteral imports require an explicit design change; static checks do not
prove runtime authorization or transactional correctness.

Type-aware ESLint uses `tsconfig.eslint.json` and the existing compiler API bridge.
The root lint command builds shared configuration and generates the Control client
first, so fresh clones have the types required by lint without a database connection.
Production source and package scripts use recommended type-checked rules. Tests
also enforce typed promise handling, misuse checks, and await validity alongside
ordinary lint/type checking; intentional asynchronous fakes do not need pointless
awaits. Promise rejection handling is explicit, including fire-and-forget work.
See the [test-authoring guide](../tests/README.md).

## English and theme behavior

Static product text is English only. Existing bilingual source requirements are
superseded by UI-001 in the [decision register](engineering/decisions.md). User
research content remains unchanged in any language; no translation administration
or language selector is planned.

Light is the first-visit default, including on dark OS settings. The shared header
contains a keyboard-operable Dark theme toggle. A `relis-theme` preference cookie
stores explicit light/dark choices for one year, scoped to the application path,
SameSite=Lax and Secure on HTTPS. The server validates the value and renders the
selected theme before JavaScript, avoiding a flash or hydration-warning suppression.
Unknown values fall back to light. This is a browser preference, not an account
settings feature. Reading the preference makes the shared layout request-rendered.

Configuration references: [typed linting](https://typescript-eslint.io/getting-started/typed-linting/),
[promise rejection handling](https://typescript-eslint.io/rules/no-floating-promises/),
[formatter configuration](https://prettier.io/docs/configuration), and
[explicit Tailwind dark themes](https://tailwindcss.com/docs/dark-mode).
