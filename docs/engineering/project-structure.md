# Project structure

Required target monorepo structure for the separate `relis_next/` application.
Historical guides use `relis/` as an alias for that root, never a nested directory.
Read the [engineering guide](engineering-guide.md), [decision register](decisions.md),
and [testing policy](testing-policy.md). Create only paths needed for authorized
work; this target tree is not evidence that features exist.

```text
relis_next/
├─ apps/
│  ├─ web/                                  # Next.js App Router frontend.
│  │  ├─ public/                            # Static assets served directly.
│  │  └─ src/
│  │     ├─ app/                            # Next.js routes.
│  │     │  ├─ layout.tsx
│  │     │  ├─ page.tsx
│  │     │  ├─ login/
│  │     │  ├─ projects/
│  │     │  │  └─ [projectId]/              # Explicit active project context.
│  │     │  │     ├─ papers/
│  │     │  │     ├─ screening/
│  │     │  │     ├─ quality-assessment/
│  │     │  │     ├─ data-extraction/
│  │     │  │     └─ reporting/
│  │     │  └─ admin/
│  │     ├─ features/                       # Frontend feature modules.
│  │     │  ├─ auth/
│  │     │  ├─ users/
│  │     │  ├─ projects/
│  │     │  ├─ papers/
│  │     │  ├─ imports/
│  │     │  ├─ screening/
│  │     │  ├─ quality-assessment/
│  │     │  ├─ data-extraction/
│  │     │  ├─ reporting/
│  │     │  └─ admin/
│  │     └─ shared/                         # Shared frontend primitives.
│  │        ├─ ui/
│  │        ├─ forms/
│  │        ├─ table/
│  │        ├─ charts/
│  │        ├─ hooks/
│  │        └─ lib/
│  │
│  ├─ api/                                  # Hono backend API.
│  │  └─ src/
│  │     ├─ main.ts                         # API entry point.
│  │     ├─ app.ts                          # API app assembly.
│  │     ├─ platform/                       # Backend foundation layer.
│  │     │  ├─ http/                        # Middleware, routing setup, responses.
│  │     │  ├─ config/                      # Runtime env config.
│  │     │  ├─ database/                    # Control DB Prisma client.
│  │     │  ├─ project-context/             # Resolves projectId, membership, role.
│  │     │  ├─ project-database/            # Per-project DB resolver/provisioner.
│  │     │  ├─ auth/                        # Sessions, tokens, passwords.
│  │     │  ├─ access-control/              # Permissions and policies.
│  │     │  ├─ audit/                       # Audit logs.
│  │     │  ├─ undo/                        # Undoable operations.
│  │     │  ├─ events/                      # Internal domain events.
│  │     │  ├─ jobs/                        # Queue abstraction.
│  │     │  ├─ storage/                     # Files, uploads, exports.
│  │     │  ├─ mail/                        # Email abstraction.
│  │     │  ├─ observability/               # Logging, metrics, tracing.
│  │     │  └─ errors/                      # Typed errors.
│  │     └─ modules/                        # Isolated ReLiS business modules.
│  │        ├─ installation/
│  │        ├─ identity/
│  │        ├─ users/
│  │        ├─ projects/
│  │        ├─ system-settings/
│  │        ├─ papers/
│  │        ├─ imports/
│  │        ├─ review-workflow/
│  │        ├─ screening/
│  │        ├─ quality-assessment/
│  │        ├─ data-extraction/
│  │        ├─ reporting/
│  │        └─ admin/
│  │
│  └─ worker/                               # Background job runtime.
│     └─ src/
│        ├─ main.ts
│        ├─ platform/                       # Worker-safe platform services.
│        │  ├─ config/
│        │  ├─ database/
│        │  ├─ project-database/
│        │  ├─ jobs/
│        │  ├─ storage/
│        │  └─ observability/
│        └─ jobs/
│           ├─ provision-project-db.job.ts
│           ├─ migrate-project-db.job.ts
│           ├─ backup-project-db.job.ts
│           ├─ import-papers.job.ts
│           ├─ detect-duplicates.job.ts
│           ├─ export-report.job.ts
│           ├─ compute-statistics.job.ts
│           └─ cleanup-temp-files.job.ts
│
├─ packages/
│  ├─ database/
│  │  └─ prisma/
│  │     ├─ control/                        # Global/control database schema.
│  │     │  ├─ schema.prisma
│  │     │  └─ migrations/
│  │     └─ project/                        # Schema applied to every project DB.
│  │        ├─ schema.prisma
│  │        └─ migrations/
│  ├─ contracts/                            # Shared Zod/API contracts.
│  ├─ ui/                                   # Optional shared design system.
│  ├─ config/                               # Shared TS/ESLint/app config.
│  └─ test-utils/                           # Shared testing helpers.
│
├─ docker/
│  ├─ web/
│  │  └─ Dockerfile
│  ├─ api/
│  │  └─ Dockerfile
│  ├─ worker/
│  │  └─ Dockerfile
│  ├─ postgres/
│  │  └─ init/
│  ├─ nginx/
│  │  └─ nginx.conf
│  └─ mailhog/
│
├─ docs/
│  ├─ development.md                       # Actual commands and baseline CI guarantees.
│  ├─ engineering/                         # Checked canonical context snapshot.
│  ├─ architecture/
│  ├─ adr/
│  ├─ feature-map/
│  ├─ database/
│  └─ migration-notes/
│
├─ tests/
│  ├─ unit/                                # Pure logic and architecture/tooling contracts.
│  ├─ e2e/
│  ├─ integration/
│  ├─ migration/
│  ├─ setup/                               # Vitest network policy and lane setup.
│  ├─ fixtures/
│  └─ README.md                            # Test-authoring guide.
│
├─ tooling/
│  ├─ lint/
│  ├─ scripts/
│  └─ generators/
│
├─ storage/
│  ├─ uploads/
│  ├─ exports/
│  └─ temp/
│
├─ .github/
│  ├─ pull_request_template.md              # Acceptance, evidence, risks, and branch/PR delivery.
│  └─ workflows/
│     └─ quality.yml                       # Baseline checks, no production deployment.
├─ .githooks/
│  └─ pre-push                             # Reject default-branch and non-branch pushes.
├─ AGENTS.md
├─ CLAUDE.md
├─ .env.example
├─ docker-compose.yml
├─ docker-compose.dev.yml
├─ docker-compose.test.yml
├─ eslint.config.mjs
├─ prettier.config.mjs
├─ tsconfig.eslint.json                    # Shared typed-lint project.
├─ tsconfig.base.json
├─ package.json
├─ pnpm-workspace.yaml
└─ README.md
```

Static product text is English only (UI-001); routes have no locale segment.
Shared UI includes an accessible light/dark theme toggle, with light as default
(UI-002). The tree does not authorize future feature implementation.
