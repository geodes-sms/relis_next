# Database contracts and operations

[`@relis/database`](../packages/database/package.json) owns schemas, migrations,
generated clients, and persistence primitives. Control and Project are distinct
targets; see [architecture](architecture.md#data-and-startup) for their responsibilities.

## Persistence contracts

The [Control schema](../packages/database/prisma/control/schema.prisma) defines
fields, types, indexes, and relations. Its
[initial SQL](../packages/database/prisma/control/migrations/20261014120000_init_control_schema/migration.sql)
also enforces partial uniqueness: one active membership per project/user, one
Owner per project, and one pending invitation per project/email. Owner invitations
are forbidden. SQL does not guarantee that a first Owner exists; transactional
repository creation supplies it.

[`createControlRepositories`](../packages/database/src/index.ts) exposes typed
user/project/membership operations and disconnect. Projections omit credential/token
internals; expected conflicts return typed outcomes. Project creation with its
creator-bound Owner and paired provisioning activation are transactional.
Membership operations prevent ordinary Owner assignment, removal, and role changes;
ownership transfer is unsupported, and there is no minimum Manager count.
These persistence rules do not implement HTTP authentication/authorization.

The [Project schema](../packages/database/prisma/project/schema.prisma) is model-free.
A successful Project migration is not evidence of review-data parity or provisioning.

## Validate and generate

```sh
pnpm schema:check
pnpm --filter @relis/database run generate:control
```

Validation does not connect to PostgreSQL. Generation recreates ignored clients;
it does not apply migrations.

## Apply schema migrations

For a deliberately selected database, configure its secret URL and run the relevant
command:

```sh
pnpm --filter @relis/database run migrate control
pnpm --filter @relis/database run migrate project
```

Each targets one database, using validated `CONTROL_DATABASE_URL` or
`PROJECT_DATABASE_URL` and its own `prisma.config.ts`. The wrapper forwards that
value to Prisma and propagates its exit code. It does not provision a database
fleet, convert PHP ReLiS data, or reset data.

Never edit applied migrations or use `db push` as a production migration procedure.
Review new SQL and compatibility; see [release recovery](deployment.md#database-changes-and-recovery).
Real repository/migration tests use disposable PostgreSQL; see [testing](testing.md).

## Local databases

Compose initializes Control and an example Project database in one PostgreSQL
volume. Initialization scripts run only on an empty data directory. Changing
names with retained data does not create a database: provision the selected
development database deliberately. Native example URLs do not reach Compose's
internal PostgreSQL port. Use migration services or a separately provisioned
native database; do not publish internal ports just to bypass configuration.

Volume lifecycle and the destructive disposable reset are documented once in
[local persistence](developer-guide.md#persistence-and-shutdown).
