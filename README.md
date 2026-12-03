# ReLiS Next

ReLiS Next modernizes ReLiS for systematic literature reviews with Next.js, React,
Hono, TypeScript, PostgreSQL, and Prisma in a pnpm workspace.

**Current status:** the application provides an API connectivity page, English
product text, light/dark themes (light by default), typed configuration, and the
Control database baseline. Authentication and systematic review workflows are
still being migrated. The local Docker stack runs development servers; production
release packaging and existing-data cutover are not ready.

Delivery progress: [project tracking guide](docs/project-tracking.md),
[live progress](https://github.com/geodes-sms/relis_next/blob/generated-docs/progress.md),
and [dependency graphs](https://github.com/geodes-sms/relis_next/blob/generated-docs/dependencies.md).

## Quick start

Use Node.js 24, the pnpm version in [package.json](package.json), and Docker with
Compose v2. From this repository:

```sh
pnpm install --frozen-lockfile
```

Copy [.env.example](.env.example) to `.env`, then run:

```sh
docker compose up --build -d
```

Wait for healthy services and successful migration containers, then open
[ReLiS Next](http://localhost:8080). See [getting started](docs/getting-started.md)
for prerequisites, native development, and safe shutdown.

## Documentation

| Audience | Guides |
| --- | --- |
| Users | [Getting started](docs/getting-started.md) · [First-run tutorial](docs/tutorial.md) · [User guide](docs/user-guide.md) |
| Developers | [Developer guide](docs/developer-guide.md) · [Architecture](docs/architecture.md) · [Database](docs/database.md) · [Testing and coverage](docs/testing.md) |
| Operators | [Configuration](docs/configuration.md) · [Local development stack](docs/local-stack.md) · [Deployment and release status](docs/deployment.md) |
| Everyone | [Troubleshooting](docs/troubleshooting.md) |
| Project team | [Project tracking, progress and dependency graphs](docs/project-tracking.md) |

The guides describe implemented behavior and its limits. Migration instructions,
agent guidance, target specifications, decisions, audits, and session records live
exclusively in [relis_migration](https://github.com/geodes-sms/relis_migration).
They are not copied into this application. This repository contains the application,
its operational/developer documentation, tests, and build/release tooling.

## Development and verification

```sh
pnpm dev
pnpm verify:static
pnpm verify
```

The full gate needs Docker and Playwright Chromium. Coverage must reach at least
90% independently for statements, branches, functions, and lines across runtime
TypeScript/JavaScript, including unimported source. See [testing](docs/testing.md)
for scope and report limitations. Work is delivered through feature branches and
pull requests; see [contributing](docs/developer-guide.md#branches-and-pull-requests).

[Feature backlog](https://github.com/geodes-sms/relis_next/issues) ·
[Legacy ReLiS](https://github.com/geodes-sms/relis)
