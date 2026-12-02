# Troubleshooting

Begin with the command that failed and its exit code. Keep connection strings,
tokens, cookies, and real research data out of shared logs. Use synthetic inputs
when reproducing a problem.

| Symptom | Check and recovery |
| --- | --- |
| Browser connection check fails | Check the API's `/health` and the public API URL. In Compose use `/api/health` through nginx. Retry after recovery. |
| API health works but the browser still fails | Confirm `NEXT_PUBLIC_API_URL` was present at web build time; rebuild after changing it. Check the exact browser origin against `API_CORS_ORIGIN`. |
| nginx health works but API requests return 502/504 | nginx's liveness does not probe upstreams. Inspect API startup logs and container health. |
| Configuration error before startup | Use the configuration CLI for that process. Check package/root environment-file precedence and invalid empty values without printing secret values. |
| API and web cannot start together | Check `API_PORT`/`WEB_PORT`; `check-ports` rejects equal effective ports. |
| Native production API uses development settings | Set `NODE_ENV=production` explicitly. Only web build/start and the deployment helper default to production. |
| Web build rejects conflicting environment modes | A local `.env` may set development mode after production files were selected. Set `NODE_ENV=production` in the build environment or separate development settings into mode-specific files. |
| Compose cannot bind a port | Choose a free positive `NGINX_HTTP_PORT`, `MAILHOG_UI_PORT`, or `SEAWEEDFS_S3_PORT`. Rebuild/restart when the public web URL changes. |
| A renamed Compose database is missing | Init scripts run only on an empty volume. Do not reset retained data; provision the selected development database deliberately. |
| Native migration cannot reach Compose PostgreSQL | Its port is internal. Use the Compose migration services, or provision a separate native development database with the appropriate URL. |
| Worker logs startup and exits | Expected for native start today. It is not yet a queue consumer; Compose's watch process stays alive without processing jobs. |
| No captured mail or stored objects | Infrastructure exists, but the application adapters are not implemented. |
| Theme choice resets | The preference is a browser cookie. Clearing cookies resets it; invalid values fall back to light. |
| Docker tests skip or required reports are missing | A skipped/empty run fails the required gate. Check daemon availability, disk space, build logs, and owned test reports; resolve the cause before claiming success. |
| Docker reports a read-only filesystem or no space | Inspect disk/daemon health. Preserve retained data; avoid broad pruning or resetting unrelated Docker resources. Re-run the affected lane after the environment is repaired. |

Useful local inspection commands:

```sh
docker compose config --quiet
docker compose ps -a
docker compose logs api web postgres migrate-control migrate-project
pnpm --filter @relis/config build
node packages/config/dist/cli.js check-ports
```

Use `config --quiet` rather than publishing the fully interpolated Compose
configuration. Report the application revision, relevant command/result, affected
service, and a redacted reproduction when opening an
[issue](https://github.com/geodes-sms/relis_next/issues).

Related guides: [getting started](getting-started.md),
[configuration](configuration.md), [local stack](local-stack.md),
[database](database.md), [testing](testing.md), and [deployment](deployment.md).
