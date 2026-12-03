# ReLiS Next

ReLiS Next modernizes ReLiS for systematic literature reviews with Next.js,
React, Hono, TypeScript, PostgreSQL, and Prisma in a pnpm workspace.

**Current status:** API connectivity, English product text, light/dark themes
(light by default), typed configuration, and the Control database baseline are
implemented. Authentication, review workflows, Project persistence, and application
queue/mail/storage integrations remain under development. The Docker stack runs
development servers; production packaging and legacy-data cutover are not ready.

## Quick start

Use Node.js 24, the pnpm version declared in [package.json](package.json), and
Docker with Compose v2. From the repository root:

```sh
pnpm install --frozen-lockfile
```

Copy [.env.example](.env.example) to `.env`, then run:

```sh
docker compose up --build -d
```

Wait for healthy services and both migration containers to exit with code 0.
Open [ReLiS Next](http://localhost:8080). See the
[developer guide](docs/developer-guide.md#local-development) for native development,
ports, inspection, and shutdown.

## Documentation

| Guide | Responsibility |
| --- | --- |
| [User guide](docs/user-guide.md) | Available controls and a first-use walkthrough |
| [Developer guide](docs/developer-guide.md) | Setup, local services, commands, and contributions |
| [Architecture](docs/architecture.md) | Implemented runtime and data boundaries |
| [Configuration](docs/configuration.md) | Variables, environment precedence, and diagnostics |
| [Database](docs/database.md) | Persistence contracts and schema operations |
| [Testing](docs/testing.md) | Test authoring, isolation, required lanes, and coverage |
| [Deployment](docs/deployment.md) | Build/start tooling, recovery, and release limitations |
| [Project tracking](docs/project-tracking.md) | Progress, dependency graphs, and tracking administration |

For agent work, start with the canonical
[agent instructions](https://github.com/geodes-sms/relis_migration/blob/main/AGENTS.md).
Migration requirements, decisions, policies, and session records belong in
`relis_migration`; application guides describe current commands and contracts.

## Verification

```sh
pnpm verify:static
pnpm verify
```

The full gate needs Docker and Playwright Chromium. See
[testing](docs/testing.md#coverage) for the four independent 90% coverage floors
and evidence limits. Deliver changes through feature branches and reviewed PRs;
see [contributing](docs/developer-guide.md#branches-and-pull-requests).

[Feature backlog](https://github.com/geodes-sms/relis_next/issues) ·
[Legacy ReLiS](https://github.com/geodes-sms/relis)
