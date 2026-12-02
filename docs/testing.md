# Writing and running tests

Tests specify observable behavior. Use the lowest level that can prove an
acceptance criterion; file placement does not turn a mock into a real integration.
See the [developer guide](developer-guide.md) for setup and static checks.

| Lane | Location | Proves |
| --- | --- | --- |
| Unit | `tests/unit/<feature>/` | Pure policies, response validation, dependency rules, tooling contracts |
| Integration | `tests/integration/<feature>/` | Actual persistence, HTTP/process boundaries, local services |
| Migration | `tests/migration/<feature>/` | Real schema upgrades, constraints, preservation and parity |
| Browser | `tests/e2e/<feature>/` | Visible user journeys through actual applications |
| Fixtures | `tests/fixtures/<feature>/` | Synthetic deterministic inputs and independently derived expectations |
| Shared helpers | `packages/test-utils/src/` | Reusable boundary fakes, process/infrastructure lifecycle helpers |

Do not relocate existing suites solely to match these descriptions. No empty
placeholder suites, duplicate package runners, skipped required tests, or test-count targets.

## Author a behavior test

1. Name the acceptance criterion and observable outcome. Keep this mapping in the
   selected issue/PR or feature document; do not duplicate the entire specification.
2. Use descriptive `describe`/`it` names and arrange, act, assert spacing. Explain
   non-obvious policy or regression rationale; do not narrate every assertion.
3. Cover success and meaningful invalid/forbidden/edge cases. Verify state and the
   absence of unwanted side effects when relevant, beyond an HTTP success code.
4. Inject collaborators at process/provider boundaries. Keep real domain logic in
   the test. Prefer factory overrides over enormous shared fixtures.
5. Close all owned clients, sockets, servers and processes in cleanup, including
   failure paths. Register cleanup before fallible setup whenever possible.
6. Run the focused file while iterating, then required affected lanes and static checks.

For example, [API response tests](../tests/unit/web/api-health.test.ts) inject
`createFetchStub`, record actual Request objects, and cover HTTP errors, malformed
JSON, wrong payload types, and connection failures. They prove response handling;
the [browser suite](../tests/e2e/docker-compose/web-health-check.spec.ts) proves the real
UI/API/proxy path. `createDeferred` exposes in-flight state without timing sleeps;
release or reject it in cleanup so assertions cannot leave work hanging.

## Isolation and external services

Unit setup blocks fetch and TCP socket connections, including loopback. Integration
and migration setup allow only `localhost`, `127.0.0.1`, and `::1` for explicitly
provisioned disposable services. Public services need fakes. Do not disable the
guard for an ordinary feature. Infrastructure installation occurs before the test
runner and is separate from application requests.

These guards cover the Vitest process, not spawned applications, Docker containers,
or Playwright's browser. Configure those processes with synthetic local endpoints;
do not claim the guard provides operating-system network isolation. Avoid broad
`vi.restoreAllMocks()`/`vi.unstubAllGlobals()` that remove shared safety setup; restore
only mocks owned by the test. Never use production or unspecified database URLs.

Existing Compose helpers assign unique project identities and verify volume
ownership before cleanup. Reuse them; never invoke broad prune commands. Run
Docker lanes sequentially on a shared daemon. Test scratch space belongs under
ignored `artifacts/tmp/`, not arbitrary user directories.

Long-running process helpers stop their owned trees (separate groups on POSIX,
`taskkill /T` on Windows) and wait for output streams to close. A direct child's
exit alone does not prove its descendants stopped. Repeated stop calls share one
cleanup operation; unconfirmed termination is an error, not a successful timeout.

## Verification and evidence

```sh
pnpm exec vitest run --config vitest.unit.config.ts tests/unit/web/api-health.test.ts
pnpm test:unit
pnpm test:integration
pnpm test:coverage
pnpm test:migration
pnpm test:e2e
pnpm verify
```

For a fresh clone, follow development setup first. Required lane wrappers build
shared configuration, prepare dependencies, and reject empty, failed, skipped,
todo, and flaky required evidence. Direct focused commands are iteration evidence,
not replacements for the affected required lanes.

Report command, exit code, discovered/passed/failed/skipped counts, criteria proved,
and remaining limits. Coverage percentages and mutation scores measure different
properties; neither replaces independent expected results or acceptance coverage.

The required combined coverage lane enforces at least **90% each for statements,
branches, functions, and lines**, over all handwritten runtime application/package
TypeScript and JavaScript, including unimported files and entry points. Run
`pnpm test:coverage` for this evidence; unit-only runs do not satisfy the coverage
gate. Inspect artifacts/coverage/index.html or coverage-summary.json for gaps.
Do not lower the floor, exclude runtime code, or add ignore hints to get green.
The threshold may increase by a recorded decision. See
[coverage scope and limitations](#coverage-gate).

Current UI criteria are English product text, light on first visit regardless of
OS preference, an accessible dark toggle, persistent explicit choices, safe invalid
cookie fallback, and correct server rendering before JavaScript. User research data
is never translated. See [user-visible behavior](user-guide.md).

| Selected criterion | Executable evidence |
| --- | --- |
| Dependency direction, public exports, runtime cycles, browser secrets, persistence ownership | [Architecture regression cases](../tests/unit/quality/architecture.test.ts) and `pnpm architecture:check` against the actual repository |
| Type-aware unsafe-value and promise handling | [Lint regression cases](../tests/unit/quality/typed-lint.test.ts) and `pnpm lint` across workspaces/tests |
| Deterministic external collaborators and response validation | [Health response cases](../tests/unit/web/api-health.test.ts) |
| Block accidental external requests while permitting disposable integration services | [Unit rejection cases](../tests/unit/quality/network-guard.test.ts) and [real local HTTP check](../tests/integration/test-utils/network-guard.test.ts) |
| Validate database error metadata before inspecting it | [Error boundary cases](../tests/unit/database/error-boundary.test.ts) plus existing real PostgreSQL repository suites |
| English UI/API, light default, both themes, keyboard operation, persistence, invalid cookie, server rendering | [Real browser suite](../tests/e2e/docker-compose/web-health-check.spec.ts) and existing API startup check |
| Consistent first-party source/configuration formatting | `pnpm format:check` in the required static gate |
| Four independent 90% floors, missing-source rejection, invalid/empty evidence, raw-ratio comparison | [Coverage gate regression cases](../tests/unit/quality/coverage-gate.test.ts) and `pnpm test:coverage` over all runtime source |
| Feature-branch pushes, protected destination refs, force/deletion/mixed-ref attempts, detached HEAD, and a different default branch | [Real local Git push cases](../tests/unit/quality/push-policy.test.ts) against exclusively owned bare fixtures; no GitHub writes |

## Required lanes

| Command | Scope |
| --- | --- |
| `pnpm test:unit` | Pure policies, modules, and tooling contracts |
| `pnpm test:integration` | Real process, Compose, and Control repository boundaries |
| `pnpm test:coverage` | Combined unit/integration run with the four coverage floors |
| `pnpm test:migration` | Real PostgreSQL schema application, clients, and constraints |
| `pnpm test:e2e` | Browser connectivity/theme journey through Compose nginx |
| `pnpm test` | Coverage followed by migration lane |
| `pnpm verify` | Static checks, coverage, migration, then browser lane |

A migration-lane pass covers the existing Control schema, not conversion of PHP
ReLiS data. Required report wrappers reject zero tests, failed/skipped/todo cases,
malformed reports, and flaky browser results. Old owned reports are cleared before
each run, so a stale report cannot stand in for new evidence. Reports are under
ignored `artifacts/quality/`; coverage output is under `artifacts/coverage/`.

## Coverage gate

[The executable policy](../tooling/coverage-policy.mjs) requires **90% each** for
statements, branches, functions, and lines. It may be raised later. Vitest's
[combined configuration](../vitest.coverage.config.ts) includes all handwritten
runtime TypeScript/JavaScript in apps/*/src and packages/*/src, including unimported
files and entry points. Declarations, generated clients/builds, dependencies, tests,
fixtures, and tooling outside runtime src are outside this denominator. There is
no per-file percentage floor; inspect individual reports for gaps in changed code.

The wrapper validates raw ratios, missing source entries, and nonempty counts.
Reports include HTML, detailed JSON, a JSON summary, and LCOV. A rounded display
value is not the basis for passing a threshold. Parent Vitest coverage does not
automatically instrument child processes, containers, or browser applications.
Direct tests measure modules; real service/browser tests prove those boundaries.

The Node and React/Next test projects have separate TypeScript configurations so
Next's ambient declarations do not invalidate intentionally missing/invalid Node
configuration fixtures. Both are checked by `pnpm typecheck:tests`.
