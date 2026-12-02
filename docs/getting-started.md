# Getting started

ReLiS Next currently provides a connectivity page, an HTTP API, and light/dark
themes. Authentication and systematic review workflows are not available yet.
For a first visit, use a local development instance with synthetic data.

## Requirements

Install Git, Node.js 24 (the CI version), the pnpm version declared in
[package.json](../package.json), and Docker with Compose v2 for the full local
stack. Run the following commands from the application root.

## Start the local stack

```sh
pnpm install --frozen-lockfile
```

Copy [.env.example](../.env.example) to `.env` and keep the example values for
local evaluation. Never commit your `.env` file. Then run:

```sh
docker compose up --build -d
docker compose ps -a
```

The first build installs dependencies inside the development images. Wait for
services with health checks to become healthy and for both migration services to exit successfully
with code 0. Open [ReLiS Next](http://localhost:8080). If you changed
`NGINX_HTTP_PORT`, use that port instead. The page should show the API welcome
message. Follow the [first-run tutorial](tutorial.md) to check connectivity and
themes.

The [local stack guide](local-stack.md) explains ports, persistence, mail capture,
object storage, and shutdown. This Compose stack runs development commands; read
[deployment](deployment.md) before planning a production installation.

## Develop without containers

After installing dependencies and copying the environment example:

```sh
pnpm dev
```

Open [the web app](http://localhost:3000). The API listens on
[port 3001](http://localhost:3001/health). The current connectivity page does not
require PostgreSQL. Native database operations require a separately provisioned
database: Compose's PostgreSQL port is internal and is not published to the host.

See [configuration](configuration.md) for overrides and the
[developer guide](developer-guide.md) for builds and checks. If startup fails,
follow [troubleshooting](troubleshooting.md).

## Stop the stack

```sh
docker compose down --remove-orphans
```

This preserves database and object-storage volumes. Use the same Compose project
name when starting again. Volume deletion is a separate, destructive action
described in the [local stack guide](local-stack.md#persistence-and-reset).
