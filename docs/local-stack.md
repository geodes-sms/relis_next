# Local development stack

[docker-compose.yml](../docker-compose.yml) runs development processes and
disposable infrastructure. It provides no production container release or TLS
configuration. Start with [getting started](getting-started.md).

## Services

| Service | Function | Access with default settings |
| --- | --- | --- |
| `nginx` | Web/API reverse proxy | `http://localhost:8080`; published on loopback only |
| `web` | Next.js development server | Internal `web:3000`, reached through nginx `/` |
| `api` | Hono development server | Internal `api:3001`, reached through nginx `/api/` |
| `worker` | `tsx watch` startup process | No published port or job consumer |
| `postgres` | PostgreSQL 17; Control and example Project databases | Internal `postgres:5432`; no host port |
| `migrate-control` | Apply versioned Control migrations | One-shot; successful exit 0 required |
| `migrate-project` | Apply migrations to the example Project target | One-shot; successful exit 0 required; schema currently model-free |
| `mailhog` | Development mail capture | UI `http://localhost:8025`; SMTP internal port 1025 |
| `storage` | SeaweedFS single-node S3-compatible infrastructure | S3 `http://localhost:8333`; management ports remain internal |

The API does not yet send mail, store objects, or use PostgreSQL. The worker
does not process jobs. Healthy infrastructure is not proof of those integrations.
MailHog's `/api/v2/messages` can inspect captured messages, but the application
currently submits none. Storage example credentials are in
[s3-identities.json](../docker/storage/s3-identities.json) and are local-only.

nginx strips the `/api/` prefix before forwarding to the API. `/nginx-health`
checks nginx itself; `/api/health` and `/api/ready` reach the API. An upstream
failure can produce a 502/504 while nginx's own health endpoint still returns 200.

## Ports and configuration

Compose reads the infrastructure variables in [.env.example](../.env.example):

| Variable | Default | Purpose |
| --- | --- | --- |
| `COMPOSE_PROJECT_NAME` | `relis` | Container/resource identity and network prefix |
| `NGINX_HTTP_PORT` | `8080` | Loopback web/API entry point |
| `MAILHOG_UI_PORT` | `8025` | Loopback mail UI |
| `SEAWEEDFS_S3_PORT` | `8333` | Loopback object endpoint |
| `POSTGRES_USER` / `POSTGRES_PASSWORD` | `relis` / `changeme` | Development PostgreSQL credentials |
| `POSTGRES_DB` | `relis_control` | Initial Control database |
| `PROJECT_TEST_DB_NAME` | `relis_project_example` | Initial example Project database |

Use known free positive ports. The web service sets
`NEXT_PUBLIC_API_URL=http://localhost:<NGINX_HTTP_PORT>/api`; the API's CORS origin
matches that public localhost origin. Open `localhost` consistently, rather than
switching to another hostname. The native `NEXT_PUBLIC_API_URL` in `.env` is not
used for this Compose setting.

Migration containers construct PostgreSQL URLs from `POSTGRES_*` and the internal
host `postgres`. Native `CONTROL_DATABASE_URL` and `PROJECT_DATABASE_URL` values
pointing to `localhost` are separate and do not reach this unpublished database.
All services share the project-scoped network. Do not publish internal ports as
a substitute for fixing an incorrect browser URL.

## Run and inspect

```sh
docker compose config --quiet
docker compose up --build -d
docker compose ps -a
docker compose logs api web migrate-control migrate-project
docker compose port nginx 80
```

`config --quiet` checks configuration without dumping interpolated credentials.
Both migration services must exit 0. A running PostgreSQL container alone does
not prove migrations ran. Application images use Node 22 development commands;
their Dockerfiles install dependencies and build shared configuration. They do
not produce production release images.

## Persistence and reset

| Command | Containers/network | Named volumes and data |
| --- | --- | --- |
| `docker compose stop` | Containers kept, stopped | Kept |
| `docker compose start` | Existing containers restarted | Reused |
| `docker compose down --remove-orphans` | Removed | Kept |
| `docker compose up --build -d` | Created/rebuilt as necessary | Existing volumes reused |
| `docker compose down --volumes --remove-orphans` | Removed | **Deleted** |

`<project>_postgres-data` holds the entire PostgreSQL cluster, including **both**
logical databases. `<project>_storage-data` holds all SeaweedFS master, filer, and
object state. Mail capture is disposable container state. Changing the Compose
project name selects different volumes; it does not migrate data.

Database initialization scripts run only on an empty PostgreSQL data directory.
Changing database-name variables with an existing volume does not create the new
database. Provision a development database deliberately or, only when all data
is disposable, reset the stack.

**Destructive reset:** `docker compose down --volumes --remove-orphans` deletes
both databases and every stored object for the selected project. Confirm the
project identity and preserve any needed data before running it. It is never
part of routine startup or shutdown. Do not use broad Docker prune commands.

For release operations see [deployment](deployment.md); for failures see
[troubleshooting](troubleshooting.md).
