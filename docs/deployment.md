# Deployment and release status

ReLiS Next is an early application baseline. The checked-in Compose stack and
Dockerfiles run development servers. There is no production container packaging,
TLS ingress configuration, release pipeline, or supported legacy-data cutover
procedure yet. Do not use the local stack's example credentials for production.

This guide describes the runnable build/start tooling and its limits. A passing
build or health response does not establish production readiness.

## Build and start commands

Install the pnpm version from [package.json](../package.json), use a supported
Node.js version (24 in CI), and install the locked dependencies with
`pnpm install --frozen-lockfile`.

Before building, set `NODE_ENV=production` in the build environment and supply the
public API URL. A copied local `.env` example sets development mode; override it
explicitly or use separate environment files for each mode. Then build:

```sh
pnpm build
```

Configure `NODE_ENV=production` explicitly before starting API or worker builds
directly. The web `build`/`start` wrapper defaults to production. Supply the
public API URL during the web build; it is inlined into the browser bundle.
See [configuration](configuration.md) for exact precedence and validation.

| Component | Start command after building | Current behavior |
| --- | --- | --- |
| API | `pnpm --filter @relis/api start` | HTTP listener with health/readiness endpoints |
| Web | `pnpm --filter @relis/web start` | Next.js server |
| Worker | `pnpm --filter @relis/worker start` | Logs startup and exits; no queue consumer |

## Native deployment helper

After configuring and building `@relis/config`, this command runs the native
orchestrator:

```sh
pnpm --filter @relis/config build
node tooling/scripts/deploy.mjs
```

The helper performs these steps in order:

1. Resolve API, web, worker, and Control database environments independently;
   validate modes/configuration and API/web port conflicts before any side effect.
   Its default mode is production. It passes the exact validated environments
   to subsequent commands.
2. Apply the Control migration to the configured database.
3. Build API, worker, and web; the web build receives its resolved public values.
4. Run the current one-shot worker to completion.
5. Start API and web as supervised child processes.

Any failed prerequisite stops the sequence and propagates its nonzero exit.
If a supervised service exits or fails to spawn, the helper terminates its owned
siblings and their descendants before reporting failure. SIGINT/SIGTERM trigger
cleanup. Cleanup targets owned process trees, with bounded escalation; it does
not kill unrelated processes by name. The web wrapper also forwards shutdown
to its Next.js child when invoked directly.

| Option | Effect |
| --- | --- |
| `--skip-migrate` | Skip Control migration and its database URL requirement |
| `--skip-build` | Reuse existing compatible build outputs |
| `--skip-worker` | Skip the one-shot worker step |

These are individual controls, not a production installation recipe. The helper
does not publish images, provision projects, probe dependency readiness, perform
rolling releases, or offer zero-downtime deployment. Its automated fixtures test
validation, ordering, and process lifecycle; they do not prove an actual production
deployment. See [the implementation](../tooling/scripts/deploy.mjs).

## Database changes and recovery

The helper migrates only the Control database; it does not fan out over Project
databases. Read [database operations](database.md) before applying a migration.
Schema application is separate from converting existing PHP ReLiS data.

Applied migration files are immutable. Review new SQL and its compatibility before
release. A destructive change needs an explicitly approved backup/recovery plan
and restore rehearsal for the selected environment. There is no generic automatic
rollback command: application rollback may be incompatible with an applied schema.
No backup, restore, production migration, or data deletion is performed by following
the documentation checks.

## Remaining release work

Production delivery still needs reviewed packaging, secret management and TLS,
operational dependency monitoring, tested backup/restore and schema compatibility,
and an approved data migration/cutover process. Authentication, review workflows,
project provisioning, queue consumption, mail, and storage integrations also remain
incomplete. Track selected work in the
[backlog](https://github.com/geodes-sms/relis_next/issues).

[CI](../.github/workflows/quality.yml) checks documentation, code, schemas, builds,
coverage, migrations, and browser behavior. It does not deploy. See
[testing](testing.md) for what those checks prove and
[troubleshooting](troubleshooting.md) for diagnostics.
