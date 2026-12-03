# Project tracking

Start with the [delivery overview](https://github.com/geodes-sms/relis_next/blob/generated-docs/README.md).

| View | Purpose |
| --- | --- |
| [Progress](https://github.com/geodes-sms/relis_next/blob/generated-docs/progress.md) | Baseline, completion, blockers, candidates, and review queue |
| [Global graph](https://github.com/geodes-sms/relis_next/blob/generated-docs/dependencies.md) | Clickable feature dependencies |
| [Feature index](https://github.com/geodes-sms/relis_next/blob/generated-docs/features/index.md) | Focused parent/child diagrams |
| [Public Project](https://github.com/orgs/geodes-sms/projects/7) | Planning and review views |
| [V1 milestone](https://github.com/geodes-sms/relis_next/milestone/1) | Explicit release baseline |

GitHub issues own requirements, relationships, titles, states, and milestone
membership. Solid graph edges block; dotted edges contain children. Colors mark
open, blocked, completed, and retired issues. Ordered execution and inherited
gates affect eligibility; eligibility does not authorize human Ready selection.
New issues appear without automatically entering V1. Parent and leaf counts,
completion and retirement remain distinct. The [issue dashboard](https://github.com/geodes-sms/relis_next/issues/341)
and parent comments are supplementary. Team policy is in the canonical
[planning guide](https://github.com/geodes-sms/relis_migration/blob/main/context/project-tracking.md).

## Synchronization

The [workflow](../.github/workflows/project-tracking.yml) reconciles on supported
issue events, PR events through a permission-free
[relay](../.github/workflows/project-tracking-events.yml), and every 30 minutes
at UTC minutes 17/47. Periodic runs recover native blocking/sub-issue changes
without direct Actions triggers. Schedules can be delayed.

For an immediate refresh, open [Actions](https://github.com/geodes-sms/relis_next/actions/workflows/project-tracking.yml),
choose **Run workflow → main**, and leave **bootstrap** unchecked. Event/scheduled
runs use default-branch code; manual runs use the selected maintainer revision.
The PR relay has no checkout/secrets; reconciliation ignores its artifacts.

Unchanged meaningful content creates no commit; review ages can change daily.
Check successful workflow runs for freshness, rather than generated-page availability:
a failure preserves the last valid publication. Branch history records changes;
weekly issue comments preserve historical snapshots.

## App administration

Use the private, organization-owned tracking App installed only on this repository.
Set its homepage to `https://github.com/geodes-sms/relis_next`; disable webhooks and
optional OAuth/user authorization. Required grants are:

| Permission | Access |
| --- | --- |
| Organization Projects | Read/write |
| Repository Issues | Read/write |
| Repository Pull requests | Read |
| Repository Metadata | Read |

In repository Actions settings, maintain:

| Setting | Type | Value |
| --- | --- | --- |
| `RELIS_TRACKING_APP_ID` | Variable | App ID |
| `RELIS_TRACKING_APP_PRIVATE_KEY` | Secret | Generated PEM key; rotate by replacing the secret |
| `RELIS_TRACKING_LEAD` | Variable | Lead username |
| `RELIS_TRACKING_REVIEWERS` | Variable | Current comma-separated reviewer usernames |

Never paste keys/tokens into chat, logs, or issues. Permission changes require
approval on the installed App, not just registration changes. Tokens are
short-lived, repository-scoped, revoked on exit, and checked for actual grants.
The App needs no Contents/Checks/Actions permissions. Set the Project
[visibility](https://github.com/orgs/geodes-sms/projects/7/settings) to Public;
publication verifies public visibility and actual view membership. Optional
linking from the repository Projects tab is a one-time maintainer action.

From the application root, `node tooling/tracking/run.mjs` uses `GITHUB_TOKEN`
for read-only GitHub access and writes local snapshots/Markdown/Mermaid under
ignored `artifacts/project-tracking/`. `--publish` uses App credentials to update
tracking. Initial setup adds `--bootstrap`; retries use the saved baseline manifest,
never newly discovered scope. Routine runs require that baseline to exist.

## Publication and recovery

A separate job publishes the verified reconciliation artifact using built-in
`GITHUB_TOKEN` Contents write, without extending App permissions. It owns only
`generated-docs`, not `main`; never grant a default-branch bypass. The reserved
branch contains generated Markdown and an ownership manifest, with one global
graph page linked from the progress report. Do not edit its files manually.

The publisher validates ownership and the whole bundle, then updates atomically
without force. Workflow concurrency serializes runs; a conflicting external ref
update fails rather than overwriting history. Built-in-token commits do not
trigger ordinary workflows; Quality excludes this generated branch.

| Failure | Action |
| --- | --- |
| Missing permissions | Approve the installation update and check actual grants. |
| Partial API read, cycles, or inconsistent views | Correct source relationships/configuration; inspect missing items in logs. Human planning fields are preserved. |
| Unmanaged/modified generated files | Investigate ownership/content before rerunning; do not force-push or delete the last valid publication. |

Successful reconciliation keeps a 30-day `project-tracking-N` artifact (N is the
attempt), including the source snapshot, publication bundle, and raw Mermaid.
Implementation: [model](../tooling/tracking/model.mjs),
[renderer](../tooling/tracking/documentation.mjs),
[publisher](../tooling/tracking/publish-docs.mjs).
