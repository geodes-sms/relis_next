# Developer guide

## Setup

Use Node.js 24 (CI), the pnpm version in [package.json](../package.json), and
Docker with Compose v2 and a reachable daemon. Follow the
[quick start](../README.md#quick-start) to install locked dependencies and create
your local `.env`. For browser tests, also install Chromium:

```sh
pnpm exec playwright install chromium
```

CI installs browser system dependencies on its disposable Linux runner.
Environment variables and file precedence are documented in
[configuration](configuration.md).

## Local development

### Compose

[docker-compose.yml](../docker-compose.yml) runs the following development services:

| Service | Default access and responsibility |
| --- | --- |
| `nginx` | Loopback `http://localhost:8080`; `/` routes to web, `/api/` to API with that prefix stripped |
| `web`, `api` | Internal `web:3000` and `api:3001`; development servers reached through nginx |
| `worker` | Watched startup process; no published port or job consumption |
| `postgres` | Internal `postgres:5432`; Control and example Project databases, no published host port |
| `migrate-control`, `migrate-project` | One-shot schema migration services; both must exit 0 |
| `mailhog` | Loopback UI `http://localhost:8025`; internal SMTP port 1025 |
| `storage` | SeaweedFS S3 at loopback `http://localhost:8333`; management ports stay internal |

Mail capture and storage are infrastructure; their application adapters are not
implemented. Local-only storage credentials are in
[s3-identities.json](../docker/storage/s3-identities.json).

```sh
docker compose config --quiet
docker compose up --build -d
docker compose ps -a
docker compose logs api web postgres migrate-control migrate-project
```

Use `config --quiet` to avoid dumping interpolated credentials. Wait for healthy
services and successful migration exits before opening the browser. Application
images use Node 22 development commands; they are not production release images.
Use `localhost` consistently. The public URL, port overrides, and native/Compose
database differences are explained in [configuration](configuration.md#compose-settings).

### Native processes

```sh
pnpm dev
```

This builds shared configuration, rejects API/web port conflicts, and starts
application development commands. Open `http://localhost:3000`; the API uses
port 3001. The current connectivity page needs no database. Native database
operations need a separately provisioned database; Compose PostgreSQL is internal.
To run an individual process, use `pnpm --filter @relis/api dev` or
`pnpm --filter @relis/web dev` from the root.

### Persistence and shutdown

| Command | Containers/network | Named volumes and data |
| --- | --- | --- |
| `docker compose stop` | Kept, stopped | Kept |
| `docker compose start` | Restarted | Reused |
| `docker compose down --remove-orphans` | Removed | Kept |
| `docker compose up --build -d` | Created/rebuilt | Reused |
| `docker compose down --volumes --remove-orphans` | Removed | **Deleted** |

`<project>_postgres-data` holds both logical databases;
`<project>_storage-data` holds all SeaweedFS state. Mail capture is disposable.
Changing `COMPOSE_PROJECT_NAME` selects different volumes; it does not migrate data.

The final command is a destructive reset, never routine shutdown. Confirm the
project identity and preserve needed data before using it on a disposable stack.
Do not use broad Docker prune commands. Database-name changes with retained
volumes need deliberate provisioning; see [database](database.md#local-databases).

### Startup failures

| Symptom | Check |
| --- | --- |
| Compose cannot bind a port | Choose a free positive published port in [configuration](configuration.md#compose-settings). |
| nginx is healthy but API requests return 502/504 | Inspect API logs and container health; nginx liveness does not probe upstreams. |
| Native migration cannot reach Compose PostgreSQL | Use Compose migration services or a separately provisioned native database. |
| Docker reports no space or a read-only filesystem | Repair disk/daemon health while preserving retained data; rerun the failed command. |

For application URL/CORS problems, use
[configuration diagnostics](configuration.md#diagnostics).

## Commands and compatibility

| Command | Scope |
| --- | --- |
| `pnpm build` | Build workspaces |
| `pnpm verify:static` | Docs, scripts, formatting, architecture, lint, types, schemas, and builds |
| `pnpm verify` | Static checks, combined coverage, migration tests, and browser tests |
| `pnpm docs:check` | Local links, README discovery, and context separation; no sibling checkout required |
| `pnpm quality:scripts` | Verify workspace validation scripts |
| `pnpm format` / `pnpm format:check` | Format/check first-party source and configuration |
| `pnpm architecture:check` | Dependency/public-export boundaries, server/browser separation, database ownership, and cycles |
| `pnpm lint` | Type-aware workspace and test lint |
| `pnpm typecheck` | Workspace and test types |
| `pnpm schema:check` | Both Prisma schemas without connecting to PostgreSQL |

Root builds/typechecks are sequential because workspace scripts may rebuild
shared configuration. Individual commands prepare their own prerequisites.
Generated output, dependencies, fixtures, and the lockfile are excluded from
formatting; Markdown uses content/structure/link checks.

Workspace compilation uses TypeScript 7. Root lint tooling uses the TypeScript 6
API alias, while `@typescript/native` supplies root `tsc`; web has its own compiler.
Inspect versions with `pnpm exec tsc --version` and
`node -p "require('typescript').version"`. Lint builds shared configuration and
generates the Control client without a database connection.

Web build/start defaults to production. If your local `.env` selects development,
set `NODE_ENV=production` in the build environment or use mode-specific files;
see [mode selection](configuration.md#environment-files-and-precedence).

[Quality CI](../.github/workflows/quality.yml) runs static/unit and separate
coverage/migration/browser lanes. `Required baseline quality` succeeds only when
every lane passes; configuring required GitHub status checks is a separate
repository setting. Synthetic diagnostics have three-day retention. CI does not
deploy; [testing](testing.md) describes evidence and coverage limits.

## Branches and pull requests

Use a named feature branch and deliver a PR. Preserve unrelated work and inspect
the staged diff. After checking for existing hooks, enable the versioned guard:

```sh
git config --local core.hooksPath .githooks
```

The [guard](../.githooks/pre-push) rejects default-branch pushes and forbidden
destination refs. Do not bypass it. Local hooks supplement server protection.
`main` requires one approving review; the project lead (`esyriani`) has an explicit
manual override to review and merge personally. GitHub does not allow authors to
approve their own PRs. This exception does not authorize an agent to approve,
merge, enable auto-merge, or push directly to `main`.

Use the [PR template](../.github/pull_request_template.md) for scope, acceptance
evidence, actual checks, and relevant data/security impact. Keep the PR in draft
when required verification is blocked. Link related context/application PRs.
Creating a PR does not authorize merging or deployment.

## Maintaining documentation

Keep one guide responsible for each topic; link to it instead of repeating its
instructions. Update current commands/contracts with behavior changes. The
[README](../README.md#documentation) indexes the guides; add a separate guide only
when a substantial task needs its own reference. Troubleshooting belongs beside
the affected procedure. Tracking administration is in [project tracking](project-tracking.md).
Agent instructions and migration policy remain in the canonical repository
linked from the README.
