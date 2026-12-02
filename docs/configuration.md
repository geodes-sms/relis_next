# Configuration

The API, web wrapper, worker, and migration command use the typed validators in
[`@relis/config`](../packages/config/src/index.ts). Startup validation happens
before listeners or migration side effects. Copy [.env.example](../.env.example)
to `.env` for local use. The examples contain development placeholders.

## Application variables

| Variable | Used by | Default / requirement |
| --- | --- | --- |
| `NODE_ENV` | API, web, worker, deployment helper | `development`, `test`, or `production`. See mode selection below. |
| `API_PORT` | API | `3001`; integer 1–65535 |
| `API_HOST` | API | `0.0.0.0`; bare hostname or valid IP, without scheme, path, credentials, or port |
| `API_CORS_ORIGIN` | API | `http://localhost:3000`; one explicit HTTP(S) origin, without path, query, credentials, or wildcard |
| `WEB_PORT` | Web runtime | `3000`; integer 1–65535, distinct from the API port when both run together |
| `NEXT_PUBLIC_API_URL` | Web browser bundle | `http://localhost:3001`; HTTP(S) URL without embedded credentials |
| `CONTROL_DATABASE_URL` | Control migration; deployment helper unless migration skipped | Required PostgreSQL URL when that step runs; secret |
| `PROJECT_DATABASE_URL` | Direct Project migration | Required PostgreSQL URL for that target; secret |

A default applies when an optional variable is absent. A supplied empty or invalid
value is rejected. Never put secrets in `NEXT_PUBLIC_*` variables: those values
are sent to the browser. Neither the API nor worker currently connects to a
database, job queue, mail service, or object store. Infrastructure variables are
not evidence of an application integration.

## Environment files and precedence

Each process searches its package directory and the workspace root (the directory
containing `pnpm-workspace.yaml`). Highest precedence wins:

1. Existing OS/shell variables.
2. Package `.env.<mode>.local`.
3. Root `.env.<mode>.local`.
4. Package `.env.local`.
5. Root `.env.local`.
6. Package `.env.<mode>`.
7. Root `.env.<mode>`.
8. Package `.env`.
9. Root `.env`.

Generic `.env.local` files are skipped in test mode; `.env.test.local` files are
still loaded. Package-specific files win within a tier. Each application's
environment is resolved independently; one application's overrides do not leak
into another. Variable expansion follows this precedence, supports escaped
literals, and rejects cycles. Unresolved references expand to empty strings,
which required/nonempty fields reject.

When `NODE_ENV` is absent, native API and worker entry points default to
`development`. The web wrapper defaults to `development` for `dev` and
`production` for `build`/`start`; the deployment helper defaults to `production`.
Set `NODE_ENV=production` explicitly when starting API/worker builds directly.
A valid explicit mode overrides command defaults. The web wrapper rejects an
empty/invalid mode and a file-provided mode that conflicts with the mode used to
select environment files, before spawning Next.js.

## Build-time and runtime values

Next.js inlines `NEXT_PUBLIC_API_URL` into the production browser bundle during
the web build. Changing it at runtime does not update an existing bundle; rebuild
the web application. API host/port/CORS and the web listening port are runtime
settings. Web builds do not need a listening port; `dev` and `start` do.

Keep the browser URL, public proxy route, and API CORS origin consistent. A URL
reachable inside Docker is not necessarily reachable by the user's browser.
For Compose, the web service sets its own literal public URL through nginx; see
[local stack configuration](local-stack.md#ports-and-configuration).

## Check configuration without starting services

```sh
pnpm --filter @relis/config build
node packages/config/dist/cli.js check api
node packages/config/dist/cli.js check worker
node packages/config/dist/cli.js check web
node packages/config/dist/cli.js check database --target control
node packages/config/dist/cli.js check database --target project
node packages/config/dist/cli.js check-ports
```

The database checks need their respective URL. The generic `check database`
command instead reads `DATABASE_URL`; normal migration commands use the explicit
Control/Project variables. Checks validate configuration, not remote availability.
`pnpm dev` checks API/web port conflicts before starting applications.

Validation diagnostics identify stable codes, categories, and safe variable names
without printing supplied values or connection strings. Do not print resolved
environments when investigating failures.

## Health endpoints

| Endpoint | Meaning |
| --- | --- |
| API `GET /health` | Liveness; returns `status`, `message`, and `service` |
| API `GET /ready` | Validated network/CORS configuration; no database, queue, storage, or mail probe |
| Proxy `GET /api/health` and `/api/ready` | The same API endpoints through nginx |
| Proxy `GET /nginx-health` | nginx liveness only, independent of upstream health |

Read [database operations](database.md), [deployment](deployment.md), and
[troubleshooting](troubleshooting.md) for the commands that use these settings.
