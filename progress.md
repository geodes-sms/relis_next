<!-- relis-tracking:generated-docs:v1 -->
# Migration progress

Automatically maintained from native GitHub issues and pull requests. Do not edit generated files.

[Tracking guide](https://github.com/geodes-sms/relis_next/blob/main/docs/project-tracking.md) · [Overview](README.md) · [Progress](progress.md) · [Global graph](dependencies.md) · [Feature index](features/index.md)

## ReLiS Next migration progress

[Project](https://github.com/orgs/geodes-sms/projects/7).

Project lead: esyriani. Current reviewers: gauranshkumar. Intern membership: managed through GitHub assignees.

Target window: summer 2027. Exact release and internship dates are unconfirmed. Forecast: unavailable until representative throughput and team availability are recorded.

| Measure | Count |
| --- | ---: |
| Baseline parent issues (reported separately) | 43 |
| Baseline open leaf issues | 270 |
| Baseline leaf issues closed as completed | 11 |
| Closed as not planned (excluded from delivery credit) | 2 |
| Open issues outside the baseline | 0 |
| Blocked open baseline leaf issues, including ancestor/sequence gates | 269 |
| Unassigned open baseline leaf issues | 270 |
| Open non-draft PRs | 1 |

Closed-as-completed is GitHub state, not an independent assertion that all acceptance criteria, human review, or parity gates passed. Parent and PR counts are excluded from leaf completion counts.

### Sequence-eligible candidates

These are candidates for human prioritization, not authorization for an agent to start work. Ownership, sizing, acceptance criteria and explicit task selection remain required.

- [#56](https://github.com/geodes-sms/relis_next/issues/56) [04.01] Inventory project-runtime entities and lifecycle contracts

### Review queue

- [#343](https://github.com/geodes-sms/relis_next/pull/343): 0 days (PR opened; review-request time unavailable).

### Dependency overview

Solid arrows are native blockers, aggregated to parents. Dotted arrows in feature graphs indicate containment. Colors distinguish open, blocked, completed, and retired work. Ordered child execution is a readiness gate; it is not invented as a native blocking edge.

```mermaid

flowchart TD
  i3["#3 Implement runtime config validation"]:::completed
  click i3 "https://github.com/geodes-sms/relis_next/issues/3"
  i4["#4 Add Docker Compose local stack"]:::completed
  click i4 "https://github.com/geodes-sms/relis_next/issues/4"
  i5["#5 Create control Prisma schema"]:::completed
  click i5 "https://github.com/geodes-sms/relis_next/issues/5"
  i6["#6 Implement reusable project Prisma schema"]:::open
  click i6 "https://github.com/geodes-sms/relis_next/issues/6"
  i7["#7 Implement API app shell"]:::blocked
  click i7 "https://github.com/geodes-sms/relis_next/issues/7"
  i8["#8 Complete job queue and progress platform"]:::blocked
  click i8 "https://github.com/geodes-sms/relis_next/issues/8"
  i9["#9 Implement upload/storage service"]:::blocked
  click i9 "https://github.com/geodes-sms/relis_next/issues/9"
  i10["#10 Seed installation and demo data"]:::blocked
  click i10 "https://github.com/geodes-sms/relis_next/issues/10"
  i11["#11 Implement Secure Login, Logout, and Session Management"]:::blocked
  click i11 "https://github.com/geodes-sms/relis_next/issues/11"
  i12["#12 Implement Registration and Email Verification"]:::blocked
  click i12 "https://github.com/geodes-sms/relis_next/issues/12"
  i13["#13 Implement Password Change, Recovery, and Administrator Force Reset"]:::blocked
  click i13 "https://github.com/geodes-sms/relis_next/issues/13"
  i14["#14 Implement Self-Service Profile and Account Preferences"]:::blocked
  click i14 "https://github.com/geodes-sms/relis_next/issues/14"
  i15["#15 Implement Google OpenID Connect Sign-In"]:::blocked
  click i15 "https://github.com/geodes-sms/relis_next/issues/15"
  i16["#16 Implement Administrator User Directory and Account Lifecycle Management"]:::blocked
  click i16 "https://github.com/geodes-sms/relis_next/issues/16"
  i17["#17 Implement Project Context, Roles, and Membership"]:::blocked
  click i17 "https://github.com/geodes-sms/relis_next/issues/17"
  i18["#18 Prepare and Provision an Isolated Project Database Template"]:::blocked
  click i18 "https://github.com/geodes-sms/relis_next/issues/18"
  i19["#19 Implement project database resolver"]:::blocked
  click i19 "https://github.com/geodes-sms/relis_next/issues/19"
  i20["#20 Build the Native Project Protocol Wizard"]:::blocked
  click i20 "https://github.com/geodes-sms/relis_next/issues/20"
  i21["#21 Implement Project Lifecycle, Project Cards, and Metadata Overview"]:::blocked
  click i21 "https://github.com/geodes-sms/relis_next/issues/21"
  i22["#22 Implement Project Workspace Navigation and Home Dashboard"]:::blocked
  click i22 "https://github.com/geodes-sms/relis_next/issues/22"
  i23["#23 Implement Direct Project Settings Management"]:::blocked
  click i23 "https://github.com/geodes-sms/relis_next/issues/23"
  i24["#24 Implement system settings and custom labels"]:::blocked
  click i24 "https://github.com/geodes-sms/relis_next/issues/24"
  i25["#25 Implement Project Paper List"]:::blocked
  click i25 "https://github.com/geodes-sms/relis_next/issues/25"
  i26["#26 Implement audit and undo UI"]:::blocked
  click i26 "https://github.com/geodes-sms/relis_next/issues/26"
  i27["#27 Implement Authors and Affiliations Directory"]:::blocked
  click i27 "https://github.com/geodes-sms/relis_next/issues/27"
  i28["#28 Implement Venue Directory"]:::blocked
  click i28 "https://github.com/geodes-sms/relis_next/issues/28"
  i29["#29 Implement Secure Import Storage and Project Job Progress"]:::blocked
  click i29 "https://github.com/geodes-sms/relis_next/issues/29"
  i30["#30 Provide one CSV Import page organised into progressive sections"]:::blocked
  click i30 "https://github.com/geodes-sms/relis_next/issues/30"
  i31["#31 Implement BibTeX and EndNote Import Parsers"]:::blocked
  click i31 "https://github.com/geodes-sms/relis_next/issues/31"
  i32["#32 Implement Screening Assignment and Reviewer Decision Flow"]:::blocked
  click i32 "https://github.com/geodes-sms/relis_next/issues/32"
  i33["#33 Implement Screening Conflict Resolution and Validation Workspaces"]:::blocked
  click i33 "https://github.com/geodes-sms/relis_next/issues/33"
  i34["#34 Implement Screening Progress Dashboard and Agreement Statistics"]:::blocked
  click i34 "https://github.com/geodes-sms/relis_next/issues/34"
  i35["#35 Implement Quality Assessment Assignment and Assessment Flow"]:::blocked
  click i35 "https://github.com/geodes-sms/relis_next/issues/35"
  i36["#36 Implement QA Results, Low-quality Exclusion, and Progress"]:::blocked
  click i36 "https://github.com/geodes-sms/relis_next/issues/36"
  i37["#37 Implement Classification Assignment and Classification Workspace"]:::blocked
  click i37 "https://github.com/geodes-sms/relis_next/issues/37"
  i38["#38 Implement the data extraction dashbord and progess"]:::blocked
  click i38 "https://github.com/geodes-sms/relis_next/issues/38"
  i39["#39 Implement Classification Results and Reporting Charts"]:::blocked
  click i39 "https://github.com/geodes-sms/relis_next/issues/39"
  i40["#40 Implement Reporting Authors and Venues"]:::blocked
  click i40 "https://github.com/geodes-sms/relis_next/issues/40"
  i41["#41 Implement CSV and BibTeX Reporting Exports"]:::blocked
  click i41 "https://github.com/geodes-sms/relis_next/issues/41"
  i42["#42 Implement Python and R Statistical Analysis Exports"]:::blocked
  click i42 "https://github.com/geodes-sms/relis_next/issues/42"
  i43["#43 Implement backup/restore and hardening"]:::blocked
  click i43 "https://github.com/geodes-sms/relis_next/issues/43"
  i44["#44 Complete CI/CD and production deployment specification"]:::blocked
  click i44 "https://github.com/geodes-sms/relis_next/issues/44"
  i312["#312 Migrate existing legacy ReLiS data with verified reconciliation and controlled cutover"]:::blocked
  click i312 "https://github.com/geodes-sms/relis_next/issues/312"
  i319["#319 Deliver maintained user, developer, and tutorial documentation for ReLiS"]:::blocked
  click i319 "https://github.com/geodes-sms/relis_next/issues/319"
  i10 -->|blocks| i11
  i10 -->|blocks| i12
  i11 -->|blocks| i12
  i12 -->|blocks| i13
  i12 -->|blocks| i17
  i13 -->|blocks| i14
  i14 -->|blocks| i15
  i15 -->|blocks| i16
  i16 -->|blocks| i17
  i17 -->|blocks| i18
  i18 -->|blocks| i19
  i19 -->|blocks| i20
  i20 -->|blocks| i21
  i20 -->|blocks| i22
  i21 -->|blocks| i22
  i22 -->|blocks| i23
  i23 -->|blocks| i24
  i24 -->|blocks| i25
  i25 -->|blocks| i26
  i25 -->|blocks| i29
  i26 -->|blocks| i27
  i27 -->|blocks| i28
  i28 -->|blocks| i29
  i29 -->|blocks| i30
  i3 -->|blocks| i4
  i30 -->|blocks| i31
  i31 -->|blocks| i32
  i312 -->|blocks| i319
  i32 -->|blocks| i33
  i33 -->|blocks| i34
  i34 -->|blocks| i35
  i35 -->|blocks| i36
  i36 -->|blocks| i37
  i37 -->|blocks| i38
  i37 -->|blocks| i41
  i38 -->|blocks| i39
  i39 -->|blocks| i40
  i4 -->|blocks| i5
  i40 -->|blocks| i41
  i41 -->|blocks| i42
  i42 -->|blocks| i43
  i43 -->|blocks| i44
  i44 -->|blocks| i312
  i5 -->|blocks| i6
  i6 -->|blocks| i18
  i6 -->|blocks| i7
  i7 -->|blocks| i8
  i8 -->|blocks| i9
  i9 -->|blocks| i10
  classDef completed fill:#d1fae5,color:#111827,stroke:#047857
  classDef blocked fill:#fee2e2,color:#111827,stroke:#b91c1c
  classDef open fill:#e0f2fe,color:#111827,stroke:#0369a1
  classDef retired fill:#e5e7eb,color:#111827,stroke:#4b5563

```

Required release evidence includes behavioral parity (#339), data reconciliation/rehearsal (#312), delivery/recovery (#44), and maintained documentation (#319). Production activation remains a separate decision.

Open baseline leaves without a size: 270; without a priority: 270.
