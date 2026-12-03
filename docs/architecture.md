# Application architecture

## Runtime boundaries

| Workspace | Implemented responsibility |
| --- | --- |
| `apps/web` | Next.js App Router, React, Tailwind; connectivity page and theme controls |
| `apps/api` | Hono HTTP app; `main.ts` loads configuration/starts the server, `app.ts` composes health/readiness routes |
| `apps/worker` | Startup entry point; logs and exits without a job consumer |
| `packages/config` | Zod environment contracts, resolution, diagnostics, and port checks |
| `packages/contracts` | Shared process-boundary schemas |
| `packages/database` | Separate Control/Project Prisma targets, clients, and typed Control repositories |
| `packages/test-utils` | Boundary fakes and owned infrastructure/process helpers |

The browser reaches API HTTP endpoints, never PostgreSQL. Applications consume
package public exports; packages do not import application internals. Persistence
belongs to `@relis/database`, shared transport schemas to `@relis/contracts`.
The [architecture checker](../tooling/lint/architecture.mjs) checks dependency
direction, public exports, server/browser separation, persistence ownership, and
cycles. Runtime authorization and transaction correctness require behavior tests.

## Data and startup

Control stores identity, global project metadata, membership, invitations, jobs,
and audit records. Project storage is separate and currently has no models.
There is no automatic project-database provisioning or migration fleet.
See [database contracts](database.md) for constraints and operations.

Entry points validate owned configuration before startup side effects. Public
web values are built into the browser bundle; secrets stay server-side.
[Health endpoints](configuration.md#health-endpoints) distinguish liveness and
configuration readiness from dependency availability.

## Theme rendering

The layout reads a validated `relis-theme` cookie before rendering, making it
request-rendered. Explicit choices last one year, with Path=/, SameSite=Lax, and
Secure on HTTPS. Invalid values fall back to light. Shared tokens cover both
light/dark presentation; there is no account-preference API. See the
[user guide](user-guide.md#first-visit) for controls and the
[browser suite](../tests/e2e/docker-compose/web-health-check.spec.ts) for verification.
