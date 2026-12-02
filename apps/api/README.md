# ReLiS API

Hono HTTP API; startup is src/main.ts and application composition is src/app.ts.
Run pnpm --filter ./apps/api dev from the application root. Read the root
[development guide](../../docs/developer-guide.md) for configuration and quality gates.
Health/readiness currently describe initialized configuration, not database or
queue connectivity. Authentication and feature endpoints remain tracked work.
