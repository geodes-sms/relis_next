# Deployment

**Production release is not ready.** The checked-in Docker stack runs development
servers, without production packaging, TLS ingress, or a supported legacy-data
cutover. Do not use example credentials in production. This guide covers the
existing native tooling; [issue #44](https://github.com/geodes-sms/relis_next/issues/44)
tracks delivery requirements.

## Build and start

Follow [development setup](developer-guide.md#setup). Set `NODE_ENV=production`
and provide the public API URL before building:

```sh
pnpm build
```

[Configuration](configuration.md) defines environment precedence and public
build-time values. Set production mode explicitly before starting API/worker
builds directly; web build/start already defaults to production.

| Component | Start command after building | Behavior |
| --- | --- | --- |
| API | `pnpm --filter @relis/api start` | HTTP listener |
| Web | `pnpm --filter @relis/web start` | Next.js server |
| Worker | `pnpm --filter @relis/worker start` | Logs startup and exits |

## Native deployment helper

For the selected, configured environment:

```sh
pnpm --filter @relis/config build
node tooling/scripts/deploy.mjs
```

The [helper](../tooling/scripts/deploy.mjs) validates each process environment and
port conflicts before side effects. It then migrates Control, builds workspaces,
runs the one-shot worker, and supervises API/web. Its default mode is production;
it forwards the exact validated environments. A failed prerequisite stops the
sequence with a nonzero exit. Service exit/spawn failure or SIGINT/SIGTERM stops
owned process trees, with bounded escalation; unrelated processes are untouched.
The direct web wrapper also forwards shutdown to its Next.js child.

| Option | Effect |
| --- | --- |
| `--skip-migrate` | Skip Control migration and its URL requirement |
| `--skip-build` | Reuse compatible build outputs |
| `--skip-worker` | Skip the one-shot worker |

The helper does not provision projects, publish images, probe dependency readiness,
or perform rolling releases. Fixture tests prove validation, ordering, and lifecycle,
not a production installation. Worker exit is expected today; healthy mail/storage
infrastructure alone does not establish application integration.

## Database changes and recovery

The helper migrates Control only. Apply Project migrations explicitly per selected
database using [database operations](database.md#apply-schema-migrations).
Schema upgrades are distinct from legacy conversion, tracked in
[issue #312](https://github.com/geodes-sms/relis_next/issues/312).

Before a destructive change, approve an environment-specific backup/recovery plan
and rehearse restoration. Review SQL and application/schema compatibility. There
is no generic automatic rollback: reverting application code may be incompatible
with an applied schema. Do not reset retained data during recovery.

[Quality CI](../.github/workflows/quality.yml) does not deploy or establish release
acceptance. It checks code/build/test evidence; see [testing](testing.md).
For startup/configuration failures, use the diagnostics beside
[configuration](configuration.md#diagnostics) and
[local development](developer-guide.md#startup-failures).
