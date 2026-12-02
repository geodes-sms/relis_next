## Problem and resulting behavior

<!-- Explain the concrete trigger, previous behavior, and resulting behavior. Keep detail proportional to the change. -->

## Scope and acceptance evidence

Issue / parent issue:
Approved decisions and relevant legacy evidence:
Related canonical-context PR, if applicable:

| Acceptance criterion | Implementation or documentation | Automated test / validation |
| --- | --- | --- |
| | | |

<!-- Use Refs #... while work remains incomplete. Close an issue only when all of its acceptance criteria are met. -->

## Verification

<!-- Record actual commands, exit codes, passed/failed/skipped counts, and scope. Distinguish mocks, real services, local results, and hosted CI. For documentation-only work, provide link/content/context checks and explain why application suites are not applicable. -->

| Command / environment | Result and evidence |
| --- | --- |
| | |

| Runtime coverage | Statements | Branches | Functions | Lines |
| --- | --- | --- | --- | --- |
| Required minimum | 90% | 90% | 90% | 90% |
| Measured result / report link | | | | |

<!-- pnpm test:coverage includes unimported runtime TypeScript/JavaScript. Do not lower thresholds or hide source to pass. Passing percentages do not excuse failed/skipped tests. Mark unavailable evidence explicitly; keep this PR in draft while required checks are blocked. -->

## UI and documentation

<!-- For UI changes, provide light/dark screenshots and keyboard/narrow-layout checks. Confirm English product text, light on first visit regardless of OS, and preserved research content. State N/A with a reason when no UI changed. -->

UI evidence:
User documentation, developer documentation, and tutorials updated / N/A reasons:
Related migration-context change / N/A reason (context stays in relis_migration):

## Data, security, and rollout

<!-- State N/A with reasons where appropriate. Distinguish Control/Project schema upgrades from existing-data conversion. Describe compatibility, reconciliation, recovery/rollback, and reviewed SQL. Do not run destructive or production operations without authorization. -->

Permissions and project-isolation evidence:
Schema / existing-data impact and migration evidence:
Rollout, recovery, and remaining risks:

## Delivery checklist

- [ ] Changes are on a named feature branch; no direct push to main or another default branch.
- [ ] The diff contains only authorized changes; secrets, personal records, generated builds, and unrelated work are excluded.
- [ ] Applicable acceptance criteria have meaningful success and failure evidence.
- [ ] Required checks and all four 90% coverage floors pass, or blockers are recorded and this PR remains in draft.
- [ ] User/developer/operator documentation is current; related context changes remain in relis_migration and are linked.

<!-- Creating this PR does not authorize merging, enabling auto-merge, or deploying. See ../docs/developer-guide.md. -->
