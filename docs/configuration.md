# Configuration

[`@relis/config`](../packages/config/src/index.ts) validates each process before
startup side effects. Copy [.env.example](../.env.example) for local development;
keep actual environment files untracked.

## Application variables

| Variable | Used by | Default / requirement |
| --- | --- | --- |
| `NODE_ENV` | API, web, worker, deployment helper | `development`, `test`, or `production`; mode selection below |
| `API_PORT` | API | `3001`; integer 1–65535 |
| `API_HOST` | API | `0.0.0.0`; bare hostname/IP without scheme, path, credentials, or port |
| `API_CORS_ORIGIN` | API | `http://localhost:3000`; one HTTP(S) origin without path, query, credentials, or wildcard |
| `WEB_PORT` | Web runtime | `3000`; integer 1–65535, distinct from API when run together |
| `NEXT_PUBLIC_API_URL` | Web browser bundle | `http://localhost:3001`; HTTP(S) URL without credentials |
| `CONTROL_DATABASE_URL` | Control migration; deployment helper unless migration skipped | Required PostgreSQL URL for that step; secret |
| `PROJECT_DATABASE_URL` | Direct Project migration | Required PostgreSQL URL for that target; secret |

Defaults apply to absent optional values. Supplied empty/invalid values fail
validation. `NEXT_PUBLIC_*` values are public; never put secrets in them.

## Environment files and precedence

Each process resolves its package directory and the workspace root independently.
Highest precedence wins:

1. Existing OS/shell variables.
2. Package `.env.<mode>.local`.
3. Root `.env.<mode>.local`.
4. Package `.env.local`.
5. Root `.env.local`.
6. Package `.env.<mode>`.
7. Root `.env.<mode>`.
8. Package `.env`.
9. Root `.env`.

Generic `.env.local` is skipped in tests; `.env.test.local` is loaded.
Expansion follows precedence, supports escaped literals, and rejects cycles.
Unresolved references become empty strings and fail nonempty/required fields.

Absent `NODE_ENV`, API/worker default to development, web `dev` to development,
web `build`/`start` and the deployment helper to production. Explicit valid modes
win. Set `NODE_ENV=production` when starting API/worker builds directly. The web
wrapper rejects empty/invalid modes and file-provided modes conflicting with the
mode used to select environment files.

## Build-time and runtime values

Next.js inlines `NEXT_PUBLIC_API_URL` at build time; changing it requires rebuilding
web. API host/port/CORS and web listening port are runtime settings. Web builds do
not require a listening port; `dev` and `start` do. Keep the browser URL, public
proxy route, and API CORS origin consistent.

## Compose settings

| Variable | Development default |
| --- | --- |
| `COMPOSE_PROJECT_NAME` | `relis` |
| `NGINX_HTTP_PORT` | `8080` |
| `MAILHOG_UI_PORT` | `8025` |
| `SEAWEEDFS_S3_PORT` | `8333` |
| `POSTGRES_USER` / `POSTGRES_PASSWORD` | `relis` / `changeme` |
| `POSTGRES_DB` / `PROJECT_TEST_DB_NAME` | `relis_control` / `relis_project_example` |

Published ports must be free positive ports. Compose sets the browser API URL to
`http://localhost:<NGINX_HTTP_PORT>/api` and CORS to that public localhost origin,
independently of native `NEXT_PUBLIC_API_URL`. Migration services build URLs from
`POSTGRES_*` and internal host `postgres`; native localhost database URLs do not
reach Compose's unpublished PostgreSQL port. See
[local development](developer-guide.md#local-development) for service access.

## Diagnostics

```sh
pnpm --filter @relis/config build
node packages/config/dist/cli.js check api
node packages/config/dist/cli.js check worker
node packages/config/dist/cli.js check web
node packages/config/dist/cli.js check database --target control
node packages/config/dist/cli.js check database --target project
node packages/config/dist/cli.js check-ports
```

Database checks need their target URL. Generic `check database` instead reads
`DATABASE_URL`; migration commands use explicit Control/Project URLs. Diagnostics
show stable codes and safe variable names, never supplied values. They validate
configuration, not remote availability. Do not print resolved environments.

| Symptom | Recovery |
| --- | --- |
| Browser fails while API health works | Check build-time `NEXT_PUBLIC_API_URL` and the exact browser origin against `API_CORS_ORIGIN`; rebuild web after public URL changes. |
| Configuration fails before startup | Check the named variable, precedence, and empty values using the process-specific CLI. |
| API/web ports conflict | Choose distinct `API_PORT`/`WEB_PORT`; `pnpm dev` checks this before startup. |
| Web build rejects environment mode | Override a development `.env` with shell `NODE_ENV=production`, or separate mode-specific files. |

## Health endpoints

| Endpoint | Meaning |
| --- | --- |
| API `GET /health` | Liveness: `status`, `message`, and `service` |
| API `GET /ready` | Validated network/CORS configuration; no database, queue, storage, or mail probe |
| Proxy `/api/health`, `/api/ready` | API endpoints through nginx |
| Proxy `/nginx-health` | nginx liveness independent of upstream health |
