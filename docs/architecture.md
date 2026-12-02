# Application architecture

This describes the implemented baseline. Future feature specifications and agent
instructions are maintained in the separate
[migration context repository](https://github.com/geodes-sms/relis_migration).

## Runtime boundaries

| Workspace | Responsibility and present implementation |
| --- | --- |
| `apps/web` | Next.js App Router, React, Tailwind CSS; API connectivity page and shared theme controls |
| `apps/api` | Hono HTTP app; `main.ts` loads configuration/starts the server, `app.ts` composes health/readiness routes |
| `apps/worker` | Node.js startup entry point; currently logs and exits, without a job consumer |
| `packages/config` | Zod-validated environment contracts, environment resolution, diagnostics, port checks |
| `packages/contracts` | Shared process-boundary contracts |
| `packages/database` | Separate Control/Project Prisma targets; generated clients and typed Control repositories |
| `packages/test-utils` | Reusable test fakes and owned infrastructure/process helpers |

The browser requests the API's health endpoint through a public HTTP(S) URL.
Native development uses ports 3000/3001; [Compose](local-stack.md) routes browser
requests through nginx on port 8080. Browser code has no direct PostgreSQL access.
The API currently has no database, queue, mail, or storage integration.

Applications consume shared package exports. Packages do not import application
internals. Persistence primitives belong to `@relis/database`; shared transport
schemas belong to `@relis/contracts`. The executable
[architecture checker](../tooling/lint/architecture.mjs) checks these boundaries,
server/browser separation, and runtime import cycles. Static import checks do not
prove authorization or transaction correctness.

## Data boundaries

The Control database contains identity, project metadata, membership, invitations,
job records, and audit records. Its 13 models and initial migration exist; this
does not mean their future HTTP workflows exist. The Project schema is currently
model-free. Clients and migration targets remain separate; no automatic
per-project provisioning or migration fleet exists. See [database](database.md).

## Presentation

Product text is English. Shared theme tokens provide light/dark presentation;
light is the first-visit default regardless of OS preference. The shared layout
reads a validated `relis-theme` cookie before rendering. Explicit choices last
one year, with Path=/, SameSite=Lax, and Secure on HTTPS; invalid values fall back
to light. This makes the layout request-rendered. There is no account preference
API. See [user guidance](user-guide.md) and [theme tests](../tests/e2e/docker-compose/web-health-check.spec.ts).

## Operations and verification

All entry points validate their owned configuration before startup side effects.
Public web values are build-time; secrets stay server-side. `/ready` reports
configuration readiness, without probing databases or queues.

Use [configuration](configuration.md), [deployment](deployment.md), and
[testing](testing.md) for operational details and evidence limits. Source audits,
decision history, task handoffs, and target feature trees are kept in migration
context rather than mixed into this current-state reference.
