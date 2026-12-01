# Mandatory testing and verification policy

Applies to application work inside the separate relis_next/ repository. Read the [required structure](project-structure.md) and [stack](stack.yml) first. Vitest is the unit/integration framework; Playwright is the end-to-end framework. This policy does not authorize unrelated features or a full infrastructure scaffold.

## Feature and bug-fix workflow

1. Read the selected parent/sub-issue, actual implementation, and relevant source contradictions. Map each applicable acceptance criterion to an automated test with an observable expected result.
2. Add tests for every new feature or changed behavior. Cover successful use, invalid input, forbidden operations, edge cases, and project/user isolation when applicable. For a bug, reproduce the original failure with a regression test before fixing it where practical.
3. Implement the authorized change and run focused tests. On any failure, inspect the output, determine whether the defect is in product code, test assumptions, or environment, fix the actual cause, and rerun.
4. After focused tests pass, rerun all affected suites and consumers plus available typecheck, lint, and build checks. Structural moves require test-discovery and import-resolution checks as well as behavior checks.
5. Repeat diagnosis, correction, and verification until passing. Do not silently ignore a pre-existing or unrelated failure: report its evidence and request scope approval if fixing it is outside the task. Missing infrastructure or permission is a blocker, not a passing result.
6. Finish with criterion-to-test traceability, exact commands and working directories, exit codes, counts of passed/failed/skipped tests, and remaining limitations. Do not mark the task complete if required checks were not performed or required integrations remain absent.

Never delete, skip, quarantine, weaken assertions, increase timeouts without diagnosis, disable validation, or change production behavior merely to make tests pass. A deliberate specification change needs explicit approval and corresponding test updates.

## Test locations

Paths below are relative to the relis_next/ application root, not the artifacts repository.

| Kind | Required location | Responsibility |
| --- | --- | --- |
| Unit | tests/unit/<feature>/ | Pure logic, policies, contracts, and architecture/tooling checks |
| Integration | tests/integration/<feature>/ | API, persistence, process startup, worker and service-boundary behavior |
| End-to-end | tests/e2e/<feature>/ | User journeys through real application boundaries using Playwright |
| Migration/parity | tests/migration/<feature>/ | Schema upgrades, legacy fixtures, data preservation and migration compatibility |
| Shared fixtures | tests/fixtures/<feature>/ | Synthetic, deterministic input/expected data; no credentials or personal records |
| Shared helpers | packages/test-utils/ | Reusable setup, builders, isolation and cleanup utilities |

Unit-test placement is resolved by ENG-004 in the [decision register](decisions.md). Use tests/unit/<feature>/. Preserve root-level discovery and shared helpers; relocate existing tests only when that move is part of the authorized task.

Configure discovery explicitly so root-level tests run from the application workspace. Avoid duplicate execution by multiple package runners. Keep test-only files out of production output, without dropping them from type checking. Do not create empty folders for features that do not exist.

## Evidence quality and safe execution

- A successful command with zero discovered tests is not feature coverage. In particular, --passWithNoTests must not be used as evidence that a feature is tested.
- Mocks prove the mocked boundary contract, not real database, process, mail, storage, queue, or browser integration. Label those results accurately; use disposable local infrastructure for integration evidence when available and authorized.
- Startup tests must assert ordering: invalid configuration exits nonzero before listening, connecting, or writing. Test the actual entry command when making a startup guarantee.
- For processes, assert exit codes, observable state, and cleanup of children; a startup banner or a timeout alone is not proof of success. Avoid fixed sleeps where observable readiness is available.
- Use isolated disposable databases/projects/files; restore state and close servers, clients, and child processes in cleanup even on failure. Never use production or an unspecified database for tests.
- Check authorization at the API boundary, not merely hidden buttons. Include cross-project access rejection where applicable.
- Use deterministic data and controlled clocks/randomness. Use actual concurrency tests for race-sensitive invariants when feasible.
- Report missing scripts as missing. A successful recursive command may skip packages without a matching script; list which packages and suites were actually covered.
- Repository dependency installation, browser binaries, and disposable local test infrastructure are part of authorized verification. Do not deploy, access production data, or run destructive operations outside that scope.

## Documentation-only changes

Validate links, issue IDs, step coverage, source attribution, and consistency of instructions. Report that application tests were not run when application code was not changed. Documentation existence does not prove feature completion.

## Executable quality gate

### Required coverage minimum (ENG-006)

Enforce **at least 90% independently for statements, branches, functions, and
lines**, especially TypeScript. The executable floor is shared in the application's
tooling/coverage-policy.mjs and enforced by `pnpm test:coverage`, `pnpm test`,
`pnpm verify`, and required CI. The threshold may increase by an approved decision;
never lower it to accommodate a change. Automatic threshold updates are disabled.

Measure combined unit and integration execution against all handwritten runtime
source under apps/*/src/ and packages/*/src/, including TS/TSX, other supported
TypeScript/JavaScript extensions, entry points, shared helpers, and files never
imported by a test. This is a global floor for each metric, not a separate 90%
requirement for every file. Review changed-file coverage and acceptance criteria
even when the aggregate passes. Type declarations have no executable behavior;
generated clients/builds, dependencies, fixtures, tests, and build/tool configuration
outside runtime src/ are outside this denominator. Do not move runtime code out of
scope or add ignore hints/exclusions just to obtain green coverage.

Coverage does not propagate automatically into child processes, Docker services,
or the Playwright browser. Keep real boundary tests and add direct behavior tests
for the same handwritten modules; do not present parent-process coverage as proof
of instrumented subprocess execution. Preserve separate unit/integration network
guards in the combined run. Migration and browser evidence remain required lanes.

Required runs clear owned old reports first. Missing, empty, invalid, skipped, or
below-floor evidence fails; compare actual covered/total counts rather than a
rounded display percentage. New runtime files must appear in the report. Store
HTML, JSON summary, detailed JSON, and LCOV under ignored artifacts/coverage/ and
publish synthetic coverage artifacts in CI. These metrics complement meaningful
assertions, failure cases, and acceptance-criterion traceability; 90% alone does
not prove correctness or completion.

Run `pnpm verify` from relis_next/ for the full baseline: context/docs integrity,
workspace-script coverage, formatting, architecture contracts, type-aware lint, all workspace/test type checks, both Prisma schema
validations, builds, combined unit/integration coverage, migration tests, and Playwright E2E.
`pnpm verify:static` is a narrower iteration command, not full completion evidence.
Required test commands fail on empty reports, zero tests, failures, or skipped/todo
cases. Docker/browser absence is a failed prerequisite, not a green required lane.

CI runs the same scripts on disposable GitHub runners. Report local and remote
results separately; a checked-in workflow is not evidence that a hosted run passed.
The initial gate covers implemented behavior. Full legacy parity, existing-data
conversion, and production recovery remain future tracked acceptance gates, not
placeholder green jobs. Do not claim the entire CI/CD parent complete from baseline CI.

Run required Docker lanes sequentially when sharing one daemon: existing resource-
protection tests observe its volume inventory. CI matrix lanes use separate runners.
Test scratch files live under the application artifacts/tmp/<lane>/ directory, which
is ignored by Git and Docker builds. Do not remove unrelated system temp/cache data.

## Test-authoring toolkit and UI contracts

Follow the application's tests/README.md for examples and fixture ownership.
Use deterministic fetch collaborators and deferred gates instead of sleeps.
Vitest unit tests block public and loopback network calls; integration/migration
lanes allow explicitly provisioned loopback services. The guard covers that runner
process, not spawned applications, containers, or browsers; those need explicit
synthetic endpoints. Preserve shared safety setup when restoring mocks.

UI-001/UI-002 require English product text, light as default regardless of OS theme,
accessible light/dark switching, persistence and safe invalid-preference fallback.
Test observable behavior in a real browser and selected-theme rendering before
JavaScript. Preserve user research content rather than translating it.
