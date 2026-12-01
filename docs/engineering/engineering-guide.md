# ReLiS engineering guide

## Development agreement

Codex and Claude Code follow the same rules. Implement only the selected request;
review remains read-only unless implementation is authorized. Inspect actual code,
the selected issue, approved decisions, and both working trees first. Make the
smallest coherent change that fixes the owning boundary. Remove obsolete in-scope
code instead of accumulating silent fallbacks, compatibility aliases, monkey
patches, or broad exception handlers. Preserve intended behavior and unrelated
changes. Do not scaffold future features merely to reproduce a tree.

Read the [structure](project-structure.md), [stack](stack.yml),
[decisions](decisions.md), and [testing policy](testing-policy.md). Use pnpm and the
committed lockfile. New production dependencies and consequential contract or
architecture changes need approval unless already authorized. Installing repository
development dependencies and test browser binaries is part of authorized verification.
Production operations and destructive data changes need separate authorization.

## Branch and pull-request delivery (ENG-007)

For authorized implementation tasks, create or reuse a named feature branch before
editing; Codex uses the codex/ prefix unless the user selects another name. Inspect
the branch, working tree, staged diff, and push destination. Commit only selected
changes, preserving unrelated work. Push the feature branch and create or update
its PR at the end, including documentation-only implementation tasks. Do not
automatically push to main, master, or another repository default branch, even
with an explicit refspec, force option, or deletion. Never bypass the push guard.
Review-only requests remain read-only.

Install each repository's versioned push guard with
`git config --local core.hooksPath .githooks` after checking for existing hooks;
preserve or integrate an existing hook rather than replacing it silently. The
pre-push guard checks both the current branch and every destination ref. Hooks are
local safeguards and can be bypassed outside this workflow; GitHub must require
PRs on the default branch wherever repository permissions and plan allow it.
Report a server-side enforcement limitation explicitly instead of claiming that
documentation or a local hook protects every client.

Use the repository PR template. Lead with the problem and resulting behavior,
link the selected issue and approved decisions, map acceptance criteria to tests,
and report exact checks and limitations. Record all four coverage metrics for
runtime changes; documentation-only work needs real documentation checks, not
invented application results. Include English/light/dark evidence for UI changes,
data/permission risks, relevant documentation, and recovery details when applicable.

Create a draft PR if checks fail or infrastructure blocks required verification.
Keep failures/skips and remaining work visible; do not label the work complete or
ready to merge. Reuse an existing PR for the same work instead of duplicating it.
When both repositories change, create linked PRs for the canonical context and
application snapshot and state their merge dependency. Finish with PR URLs and
verification status. If publishing or PR creation is unavailable, report the exact
blocker and retain the prepared branch and diff. Creating a PR never authorizes
merging, auto-merge, deployment, or changes to unrelated work.

## Responsibility boundaries

- Web routes compose pages; features own interactions; shared components serve real
  reuse. Web code never imports database clients or server secrets.
- API routes validate HTTP input, invoke use cases, and map typed results. Services
  own business policy and transactions; repositories own persistence. Startup
  assembles dependencies and lifecycle only.
- Workers validate versioned payloads and invoke reusable workflows. Define
  idempotency, bounded retry/backoff, permanent failure, cancellation, and recovery.
- Shared contracts derive types from Zod. Validate HTTP input, provider responses,
  configuration, job payloads, and stored JSON at their owning boundaries.
- Applications use package public exports; packages never import application
  internals. Avoid cycles. Split real responsibilities rather than imposing file
  length budgets or producing many shallow modules. Enforce dependency direction,
  public exports, browser/server separation, and runtime cycle checks with the
  application architecture gate; these checks complement runtime isolation tests.
- Control identity/authority and Project review data stay separate. Do not invent
  cross-database foreign keys or imply transactions span both databases. Specify
  partial failure and recovery for workflows crossing those boundaries.
- Keep caller-owned write transactions short. Release connections before slow
  provider calls and revalidate state before applying results. Reads/rendering do
  not silently seed or repair data. Use database constraints for concurrent
  invariants where possible, with actual race tests where policy participates.

## Domain correctness and migration

Use canonical semantic types and policies instead of scattered role/status strings.
Distinguish assignment state, saved work, and completion. Define state transitions,
permissions, protocol versions, and historical attribution. Each report/export uses
its own approved eligibility scope. Scientific calculations need documented formulas,
edge cases, and independently derived fixtures. Legacy behavior is evidence; known
vulnerabilities and accidental implementation details are not preservation requirements.

Existing-data conversion is distinct from schema migrations and provisioning.
Specify source versions, identity mapping, credential policy, reconciliation,
repeatability, failure recovery, and cutover separately. Do not access production
data or infer credential conversion policy from a feature request. Use synthetic
or explicitly approved sanitized fixtures.

## Security and reliable operation

Enforce authorization at API, worker, and storage boundaries, including current
membership and project isolation. Hidden controls are not authorization. Protect
cookie-origin/CSRF boundaries appropriate to authentication. Validate filenames,
URLs, pagination, uploads, and provider output. Escape untrusted text and neutralize
spreadsheet formulas in CSV values. Never expose credentials, internal errors,
connection strings, or sensitive review data in logs or client errors.

Inject external collaborators so deterministic tests need no public network.
Explicitly provisioned disposable local services are allowed. Bound connection
pools, pagination, uploads, retries, and caches. Index real access patterns. Version
migrations, review SQL, preserve custom constraints, and never edit applied migrations.
Readiness describes dependencies actually checked, separately from process liveness.

## User interface, English, and themes

Use the approved React/Next.js/Tailwind conventions and shared interaction patterns.
Model loading, empty, failure, success, and unavailable states truthfully. Preserve
filters and navigation context after mutations. Provide semantic HTML, keyboard
operation, visible focus, labels, accessible dialogs/tables, usable narrow layouts,
and accessible chart values.

Static product text is exclusively English, including errors, notifications, help,
and accessibility labels. Do not add locale routes, translation catalogs, language
settings, or a translation administration feature. Preserve user-entered research
data verbatim in any language. UI-001 supersedes bilingual source requirements.

Support light and dark themes. Light is the first-visit default regardless of OS
preference; save an explicit browser choice and render it consistently on later
pages without a theme flash or hydration suppression. Use shared theme tokens,
visible focus, adequate contrast, and accessible charts/tables in both themes.
Test keyboard switching, persistence, invalid preferences, and narrow layouts.
Implementation details belong in developer documentation unless they explain a
meaningful user decision.

## Documentation and completion

Document public boundaries, transaction assumptions, important side effects, and
non-obvious rationale concisely. Update setup, commands, configuration, architecture,
contracts, and user guidance alongside behavior. Link requirements to implementation
and evidence without duplicating full specifications. Include relevant user,
developer, and tutorial documentation in feature scope; label future functionality.

Use the shared formatter and type-aware lint policy; handle promise rejections
explicitly. Follow the application tests/README.md for behavior-focused test
authoring, reusable fakes, network restrictions, isolation, and evidence.

Maintain at least 90% coverage independently for statements, branches, functions,
and lines over all handwritten runtime TypeScript/JavaScript, including unimported
files (ENG-006). Run the required combined coverage lane; do not hide uncovered
code, lower thresholds, or substitute percentages for acceptance and failure tests.
The floor may increase through a recorded approved decision.

Use focused checks during iteration and the required gate before completion. Report
commands, exit codes, discovered/passed/failed/skipped counts, mocked versus real
boundaries, and remaining gaps. Review correctness, isolation, maintainability,
test effectiveness, documentation drift, and obsolete code. Record precise unresolved
findings; review does not authorize unrelated fixes or the next issue.
