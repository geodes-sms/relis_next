# Project management and delivery tracking

Start with the automatically maintained [delivery overview](https://github.com/geodes-sms/relis_next/blob/generated-docs/README.md).

| View | Use |
| --- | --- |
| [Current progress](https://github.com/geodes-sms/relis_next/blob/generated-docs/progress.md) | Release scope, completed/open leaf work, blockers, eligible candidates and review queue |
| [Global dependency graph](https://github.com/geodes-sms/relis_next/blob/generated-docs/dependencies.md) | Clickable issue nodes and prerequisites across features |
| [Feature graph index](https://github.com/geodes-sms/relis_next/blob/generated-docs/features/index.md) | Navigate focused parent/child dependency diagrams |
| [Public Project](https://github.com/orgs/geodes-sms/projects/7) | Roadmap, current work, review queue, dependencies and release readiness |
| [V1 Migration milestone](https://github.com/geodes-sms/relis_next/milestone/1) | Explicit release baseline |

GitHub issues supply the requirements, native relationships, titles, statuses and
milestone membership. These pages use the same tracking model as the Project and
the supplementary [issue dashboard](https://github.com/geodes-sms/relis_next/issues/341)
and parent-issue graph comments. The generated pages introduce no dependency register.

## Reading the graphs and progress

Click an issue node to open its source. Solid arrows show native blocking
relationships. Dotted arrows show containment on feature pages. Colors distinguish
open, blocked, completed and retired issues. Ancestor prerequisites and explicit
child execution order remain readiness gates; ordering is not presented as an
invented native blocking edge.

New issues appear automatically in the Project and appropriate graphs. Assign an
issue to V1 Migration explicitly to include it in the release baseline. Closing
as completed and closing as not planned have different meanings. Parent and PR
counts are separate from leaf delivery counts; issue closure alone does not prove
independent acceptance. Eligibility identifies candidates for human selection,
ownership and Ready authorization.

## Synchronization and freshness

The [tracking workflow](../.github/workflows/project-tracking.yml) reconciles on
supported issue events and relevant PR events. A permission-free
[PR-event relay](../.github/workflows/project-tracking-events.yml) performs no
checkout or secret access; its completion wakes the trusted default-branch
workflow through `workflow_run`. GitHub blocks `pull_request_target` by default
on public repositories, so the relay uses the supported `pull_request` event.
Reconciliation also runs every 30 minutes at
17 and 47 minutes past each UTC hour. GitHub may queue or delay scheduled runs.
Native blocking and sub-issue changes have webhook events but no direct Actions
trigger in the current [supported event list](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows).
Periodic reconciliation rereads all native relationships, recovering changes that
did not produce a supported workflow event.

For an immediate refresh, open [Actions → Project tracking](https://github.com/geodes-sms/relis_next/actions/workflows/project-tracking.yml),
select **Run workflow**, choose **main**, and leave **bootstrap** unchecked.
Manual dispatch executes the selected revision so maintainers can validate a
reviewed feature branch before merging. Issue/PR/scheduled runs use default-branch
code, and never check out a contributor's PR code while holding the App key.
Reconciliation ignores artifacts and source revisions from the PR relay; its
publisher consumes only its own verified reconciliation artifact.

Generated pages omit generation timestamps. Unchanged meaningful content creates
no commit. Review ages can change with elapsed days. Consult successful workflow
runs for the last reconciliation time and the [generated branch history](https://github.com/geodes-sms/relis_next/commits/generated-docs/)
for content changes. A failure preserves the last valid pages; their continued
availability does not mean the latest reconciliation succeeded. Weekly issue
snapshots remain historical.

## Publication and recovery

The `generated-docs` branch contains only generated Markdown and an ownership
manifest. Main holds this maintained entry point, implementation and operational
guidance. Do not edit generated files; change source issues or the renderer.

The reconciliation job uses the existing organization App for Project and issue
updates. A separate job receives only the built-in `GITHUB_TOKEN` with
`contents: write` to publish documentation. It uses the exact source revision and
artifact produced by the successful reconciliation job. The App needs no new
permissions. No workflow private key or token is written into generated output.

Publication validates the entire bundle and existing branch ownership before
writing. It replaces the managed tree atomically without force updates; stale
feature pages disappear together with the updated index. Workflow concurrency
serializes reconciliation and publication. A concurrent external branch update
fails the non-forced ref update instead of overwriting history. Unmanaged or
modified files fail validation and require maintainer investigation.

`GITHUB_TOKEN` commits do not trigger ordinary workflows. Quality CI also excludes
the documentation-only branch; source changes still require the full quality gate
on a feature branch and PR. Never grant this publisher a default-branch bypass.
Keep any future ruleset compatible with this reserved branch, without weakening
main's PR requirements.

If a run fails, inspect its log and correct the reported source, permission or
ownership problem. Rerun the workflow; do not force-push or delete the last valid
publication. Each successful reconciliation uploads a 30-day `project-tracking-N`
artifact, where N is its attempt number, containing generated Markdown, a
publication bundle, source snapshot and raw `dependencies.mmd`.

Implementation: [model](../tooling/tracking/model.mjs),
[documentation renderer](../tooling/tracking/documentation.mjs),
[publisher](../tooling/tracking/publish-docs.mjs).
App administration and command details are in the [developer guide](developer-guide.md#repository-tracking-automation).
Team policy, decisions and planning instructions remain exclusively in the
[canonical migration context](https://github.com/geodes-sms/relis_migration/blob/main/context/project-tracking.md).
