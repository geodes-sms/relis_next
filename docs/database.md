# Database reference and operations

The [`@relis/database`](../packages/database/package.json) workspace owns Prisma
schemas, migrations, generated clients, and persistence primitives. The Control
and Project targets are separate. The current API does not yet consume these
repositories or expose their business workflows.

## Current schemas

The [Control schema](../packages/database/prisma/control/schema.prisma) contains:

| Models | Storage responsibility |
| --- | --- |
| `User` | User identity/status |
| `EmailVerificationToken`, `PasswordResetToken` | Account verification/reset records |
| `ExternalIdentity`, `OidcLoginTransaction`, `Session` | External login links, transactions, sessions |
| `Project`, `ProjectResearchQuestion` | Project metadata and ordered research questions |
| `Membership`, `Invitation` | Project roles, lifecycle, invitations |
| `ProjectCreationDraft` | Pending creation input |
| `JobRecord`, `AuditEvent` | Job status and audit records |

Field types, nullability, indexes, and relations are defined in the schema. The
[versioned initial SQL](../packages/database/prisma/control/migrations/20261014120000_init_control_schema/migration.sql)
also contains partial uniqueness constraints: at most one active membership per
project/user, one Owner membership per project, and one pending invitation per
project/email. A check prevents inviting someone as Owner. The SQL cannot guarantee
that a first Owner exists; transactional repository creation supplies that part.

The [Project schema](../packages/database/prisma/project/schema.prisma) has no
models yet. A successful Project migration command does not establish review-data
parity or automatic provisioning.

## Repository contracts

[`createControlRepositories`](../packages/database/src/index.ts) exposes typed
user, project, and membership operations plus disconnect. Repository projections
avoid exposing credential/token internals. Operations return typed outcomes for
expected conflicts. Creating a project and its creator-bound Owner membership is
transactional; paired provisioning activation is also transactional.

Project roles are `PROJECT_OWNER`, `PROJECT_MANAGER`, `REVIEWER`, `VALIDATOR`, and
`GUEST`. Owner membership is assigned to the creator; membership operations protect
it against removal, role changes, and ordinary assignment. Ownership transfer is
unsupported. There is no minimum Manager-count rule. These persistence invariants
do not implement HTTP authentication/authorization. Historical policy decisions
and unresolved product questions belong to the
[migration context repository](https://github.com/geodes-sms/relis_migration).

## Validate and generate

```sh
pnpm schema:check
pnpm --filter @relis/database run generate:control
```

Schema validation does not connect to PostgreSQL. Client generation is not a
migration. Generated output is ignored and recreated during verification/build.

## Apply schema migrations

For a deliberately selected database, configure the relevant secret URL and run:

```sh
pnpm --filter @relis/database run migrate control
pnpm --filter @relis/database run migrate project
```

These are separate commands for separate targets, not a required pair for every
installation. The wrapper validates `CONTROL_DATABASE_URL` or
`PROJECT_DATABASE_URL` before spawning the real Prisma CLI with that target's
`prisma.config.ts`. It forwards the validated value and propagates Prisma's exit
code. It applies existing migrations to one supplied database; it does not create
all project databases, migrate existing PHP data, or reset a database.

Never edit an applied migration, use `db push` as a production migration procedure,
or run a reset against retained data. Review SQL, compatibility, backup, and recovery
for the selected release. See [deployment](deployment.md#database-changes-and-recovery).

## Local persistence and tests

Compose initializes the Control and example Project databases inside a single
PostgreSQL volume. Database-name changes apply only during first initialization.
See [local stack persistence](local-stack.md#persistence-and-reset); the native
example URLs do not connect to Compose's unpublished PostgreSQL port.

Real repository integration tests and migration constraint tests use disposable
PostgreSQL. They are distinct from source validation and legacy-data conversion.
See [testing](testing.md) for commands, isolation, and evidence.
