# syntax=docker/dockerfile:1
# Local development image for apps/worker; see docs/local-stack.md.
# Also reused by the one-shot Control/Project migration services.
FROM node:22-bookworm-slim

RUN apt-get update \
  && apt-get install -y --no-install-recommends curl \
  && rm -rf /var/lib/apt/lists/*

ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"

RUN corepack enable

WORKDIR /app

COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY apps/web/package.json apps/web/package.json
COPY apps/api/package.json apps/api/package.json
COPY apps/worker/package.json apps/worker/package.json
COPY packages/config/package.json packages/config/package.json
COPY packages/contracts/package.json packages/contracts/package.json
COPY packages/database/package.json packages/database/package.json
COPY packages/test-utils/package.json packages/test-utils/package.json

RUN pnpm install --frozen-lockfile

# docker-compose.yml's dev service bind-mounts apps/worker/src and
# packages/config/src over this at runtime; node_modules, the Prisma CLI
# used by the migrate-* services, and the initial @relis/config build
# below are not mounted over and survive from this image layer.
COPY . .

# See docker/web/Dockerfile for why this is baked here AND rebuilt again
# by the `command:` override at every container start.
RUN pnpm --filter @relis/config build

# No EXPOSE: apps/worker opens no network listener in either mode (see
# the inventory doc §3.3/§7) — neither does the migrate-* reuse of this
# image, which runs a one-shot CLI command and exits.

CMD ["sh", "-c", "pnpm --filter @relis/config build && exec pnpm --filter @relis/worker dev"]
