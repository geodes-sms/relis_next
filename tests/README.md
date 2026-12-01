# Writing and running tests

Tests specify observable behavior. Read the [mandatory policy](../docs/engineering/testing-policy.md)
and [development commands](../docs/development.md) first. Use the lowest level that
can prove an acceptance criterion; file placement does not turn a mock into a real integration.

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

For example, [API response tests](unit/web/api-health.test.ts) inject
`createFetchStub`, record actual Request objects, and cover HTTP errors, malformed
JSON, wrong payload types, and connection failures. They prove response handling;
the [browser suite](e2e/docker-compose/web-health-check.spec.ts) proves the real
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
[coverage scope and limitations](../docs/development.md#required-coverage).

Current UI criteria are English product text, light on first visit regardless of
OS preference, an accessible dark toggle, persistent explicit choices, safe invalid
cookie fallback, and correct server rendering before JavaScript. User research data
is never translated. See [the decision register](../docs/engineering/decisions.md).

| Selected criterion | Executable evidence |
| --- | --- |
| Dependency direction, public exports, runtime cycles, browser secrets, persistence ownership | [Architecture regression cases](unit/quality/architecture.test.ts) and `pnpm architecture:check` against the actual repository |
| Type-aware unsafe-value and promise handling | [Lint regression cases](unit/quality/typed-lint.test.ts) and `pnpm lint` across workspaces/tests |
| Deterministic external collaborators and response validation | [Health response cases](unit/web/api-health.test.ts) |
| Block accidental external requests while permitting disposable integration services | [Unit rejection cases](unit/quality/network-guard.test.ts) and [real local HTTP check](integration/test-utils/network-guard.test.ts) |
| Validate database error metadata before inspecting it | [Error boundary cases](unit/database/error-boundary.test.ts) plus existing real PostgreSQL repository suites |
| English UI/API, light default, both themes, keyboard operation, persistence, invalid cookie, server rendering | [Real browser suite](e2e/docker-compose/web-health-check.spec.ts) and existing API startup check |
| Consistent first-party source/configuration formatting | `pnpm format:check` in the required static gate |
| Four independent 90% floors, missing-source rejection, invalid/empty evidence, raw-ratio comparison | [Coverage gate regression cases](unit/quality/coverage-gate.test.ts) and `pnpm test:coverage` over all runtime source |
| Feature-branch pushes, protected destination refs, force/deletion/mixed-ref attempts, detached HEAD, and a different default branch | [Real local Git push cases](unit/quality/push-policy.test.ts) against exclusively owned bare fixtures; no GitHub writes |
