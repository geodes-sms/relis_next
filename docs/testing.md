# Writing and running tests

Use observable outcomes and the lowest level that proves the acceptance criterion.
A file's location does not turn a mocked boundary into a real integration.
Follow [development setup](developer-guide.md#setup) for prerequisites.

## Placement and authoring

| Lane | Location | Proves |
| --- | --- | --- |
| Unit | `tests/unit/<feature>/` | Pure policies, response validation, architecture/tooling contracts |
| Integration | `tests/integration/<feature>/` | Actual persistence, HTTP/process boundaries, local services |
| Migration | `tests/migration/<feature>/` | Real schema upgrades, constraints, preservation/parity |
| Browser | `tests/e2e/<feature>/` | User journeys through actual applications |
| Fixtures | `tests/fixtures/<feature>/` | Synthetic inputs and independently derived expectations |
| Shared helpers | `packages/test-utils/src/` | Boundary fakes and owned infrastructure/process lifecycle |

1. Map the selected criterion to observable outcomes in the issue/PR; do not copy
   the specification into the guide or relocate existing suites just for appearance.
2. Use descriptive `describe`/`it` names and arrange/act/assert spacing. Explain
   non-obvious policy or regression rationale.
3. Cover success and meaningful invalid/forbidden/edge cases, checking state and
   unwanted side effects where relevant.
4. Inject process/provider collaborators while retaining real domain logic. Prefer
   factory overrides to enormous shared fixtures.
5. Register cleanup before fallible setup; close owned clients, servers, sockets,
   and process trees, including failure paths.
6. Iterate with a focused file, then run affected required lanes and static checks.

For example, [response tests](../tests/unit/web/api-health.test.ts) use
`createFetchStub` to record requests and cover invalid JSON/payloads, HTTP errors,
and connection failures. `createDeferred` controls in-flight state without sleeps;
release/reject it in cleanup. The
[browser suite](../tests/e2e/docker-compose/web-health-check.spec.ts) proves the real
UI/API/proxy path, including the [documented theme behavior](user-guide.md).

## Isolation and cleanup

Unit setup blocks fetch and TCP, including loopback. Integration/migration setup
permits only `localhost`, `127.0.0.1`, and `::1` for explicitly provisioned disposable
services. Fake public services; never use production or unspecified database URLs.
Do not disable the guard or remove shared setup through broad
`vi.restoreAllMocks()`/`vi.unstubAllGlobals()`; restore only test-owned mocks.

The guards cover the Vitest process, not child applications, containers, or browsers.
Configure those with synthetic local endpoints. Infrastructure installation precedes
the runner and is separate from application requests.

Reuse Compose helpers with unique identities and verified volume ownership; run
Docker lanes sequentially on a shared daemon. Scratch space belongs under ignored
`artifacts/tmp/`. Avoid broad pruning. Process helpers stop their owned trees and
wait for streams to close; direct-child exit alone does not prove cleanup.
Repeated stop calls share cleanup, and unconfirmed termination fails.

## Commands and evidence

```sh
pnpm exec vitest run --config vitest.unit.config.ts tests/unit/web/api-health.test.ts
```

Focused commands support iteration. Required wrappers prepare prerequisites and
reject empty, failed, skipped, todo, flaky, or malformed evidence:

| Command | Required scope |
| --- | --- |
| `pnpm test:unit` | Unit suite |
| `pnpm test:integration` | Real integration boundaries |
| `pnpm test:coverage` | Combined unit/integration evidence and coverage gate |
| `pnpm test:migration` | PostgreSQL schema/client/constraint tests |
| `pnpm test:e2e` | Browser journey through Compose nginx |
| `pnpm test` | Coverage followed by migration |
| `pnpm verify` | Static checks, coverage, migration, browser |

Report commands, exit codes, discovered/passed/failed/skipped counts, criteria,
real-versus-mocked boundaries, and remaining gaps. The migration lane currently
covers Control, not PHP data conversion. Old owned reports are cleared before
runs; output belongs in `artifacts/quality/` and `artifacts/coverage/`.

If a Docker lane skips or has no report, inspect daemon availability, disk space,
startup/build logs, and owned reports; fix the cause and rerun. A successful build
or stale report is not passing test evidence.

## Coverage

[The executable policy](../tooling/coverage-policy.mjs) requires **90% each** for
statements, branches, functions, and lines. `pnpm test:coverage` includes unimported
runtime source and entry points under `apps/*/src` and `packages/*/src`. Declarations,
generated output, dependencies, tests, fixtures, and tooling outside runtime src
are outside the denominator. There is no per-file floor; inspect changed files
for gaps. Raising the threshold requires a recorded decision; never lower it or
hide runtime source to obtain green results.

The wrapper checks raw ratios, missing files, and nonempty counts. HTML, detailed
JSON, JSON summary, and LCOV are in `artifacts/coverage/`. Unit-only runs do not
satisfy the combined gate. Child processes, containers, and browser applications
are not automatically instrumented by parent Vitest coverage; their real tests
prove boundaries separately. Percentages do not replace acceptance evidence.

Node and React/Next tests have separate TypeScript configurations to isolate Next
ambient types from invalid Node configuration fixtures. Both run under
`pnpm typecheck:tests`.
