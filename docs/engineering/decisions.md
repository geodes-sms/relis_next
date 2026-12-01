# Decision register

Reconciled on 2026-12-01. This index records scope and evidence; it does not replace
the source decision or authorize implementation of the backlog.

## Authorized engineering decisions

| ID | Decision and scope | Evidence |
| --- | --- | --- |
| ENG-001 | Separate sibling `relis_migration` and `relis_next` repositories; historical `relis/` means application root. No nested submodule required. | Current human context-repair request and inspected checkouts; obsolete `.gitmodules` had no tracked gitlink. |
| ENG-002 | Codex and Claude Code may implement authorized application work; review/documentation scope stays separate. | Explicit human authorization on 2026-12-01. |
| ENG-003 | Canonical guidance remains in `relis_migration/context`; the application carries an exact generated snapshot and digest manifest. | Engineering implementation of authorized context repair. |
| ENG-004 | Unit tests use `tests/unit/<feature>/`; existing integration/E2E/migration/fixture categories remain. | Engineering convention selected under authorized context/testing repair; resolves placement, not product policy. |
| ENG-005 | Baseline CI uses real scripts and rejects empty/skipped required evidence; future parity/cutover gates remain tracked work. | Authorized baseline CI; [issue #295](https://github.com/geodes-sms/relis_next/issues/295). |
| ENG-006 | Coverage must be at least 90% for each of statements, branches, functions, and lines across handwritten runtime application/package TypeScript and JavaScript. Include unimported source and entry points. This is a minimum that may increase later; do not lower it or hide source to fit current results. | Explicit human coverage instruction on 2026-12-01; four-metric gate implements the requested minimum. |
| ENG-007 | Authorized implementation ends with a feature-branch push and a PR; never automatically push to main, master, or another default branch. Use a draft PR for blocked verification, preserve unrelated changes, and do not merge or enable auto-merge without separate authorization. | Explicit human PR-template and branch-delivery instruction on 2026-12-01. Supersedes the earlier blanket prohibition on commits/pushes for authorized implementation tasks; review-only scope remains read-only. |

## Current product decisions — 2026-12-01

| ID | Approved decision | Consequences and superseded requirements |
| --- | --- | --- |
| UI-001 | ReLiS Next is exclusively English. Explicit human instruction in the current engineering-alignment request. | All static UI, errors, notifications, help, and maintained documentation use English. Remove planned locale routes, language selectors/catalogs, and translation management from the target. Preserve user research data verbatim. Supersedes localization requirements in guides 09/12/20/23, their child guides and matching GitHub criteria; source history remains evidence, not implementation authorization. Existing nullable `preferredLocale` schema data is historical; this decision does not authorize editing an applied migration or dropping persisted values. |
| UI-002 | Support light and dark themes; light is the default. Explicit human instruction in the same request. | First visits use light even when the OS prefers dark. Provide an accessible toggle and persist an explicit browser choice. The current implementation uses a validated preference cookie for server-consistent rendering; no account-preference feature is implied. Unknown cookie values fall back to light. Cover both themes in future UI work. |

## Previously approved product decisions

The [role/ownership decision](https://github.com/geodes-sms/relis_next/blob/main/docs/architecture/control-database-role-decision.md)
records explicit user selections for sections 3.1–3.4, associated with
[issue #53](https://github.com/geodes-sms/relis_next/issues/53). This reconciliation
carries those recorded decisions forward; it does not claim new independent approval.

| ID | Recorded decision | Bounds |
| --- | --- | --- |
| ROLE-001 | `PROJECT_OWNER` replaces `PROJECT_ADMIN`; roles are Owner, Manager, Reviewer, Validator, Guest. | Terminology/model resolution, not authorization to rename persisted legacy data. |
| ROLE-002 | Creator-bound Owner membership cannot be removed or role-changed through membership endpoints; no minimum Manager count. | Does not decide Owner-user archival. |
| ROLE-003 | Ownership transfer is unsupported in current scope; creation attribution remains immutable. | Future transfer requires a decision and migration review. |
| ROLE-004 | Metadata/lifecycle administration and all Settings tabs are Owner + Application Administrator only. | Supersedes conflicting Manager access in guides 19/21, not every other action by analogy. |

## Still unresolved

- Queue backend: pg-boss versus BullMQ; dependency presence is not a decision.
- Owner-account archival and its effect on projects (role record section 3.5).
- Creation eligibility, invitation validity, public visibility, and Guest screening
  access beyond resolved role vocabulary.
- Conflicting screening/validation, QA actions, extraction reassignment, chart types,
  scientific formulas, and missing dependency contracts.
- Legacy credential conversion and data-migration/cutover policy.

The canonical source-discrepancy register in `relis_migration/context/notion-tasks/`
contains detailed evidence. Record new decisions with status, scope, source/approval,
affected issues, consequences, and superseded statements. Leave unrelated questions
open. Specific direct-streaming exports do not acquire jobs/storage merely because
generic infrastructure describes persisted artifacts.
