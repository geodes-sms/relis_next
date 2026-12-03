<!-- relis-tracking:generated-docs:v1 -->
# Feature #319: Deliver maintained user, developer, and tutorial documentation for ReLiS

Automatically maintained from native GitHub issues and pull requests. Do not edit generated files.

[Feature index](index.md) · [Overview](../README.md) · [Progress](../progress.md)

[Source issue](https://github.com/geodes-sms/relis_next/issues/319). Solid edges block work; dotted edges contain children. Ordered execution is a readiness gate, not an invented blocking edge.

```mermaid
flowchart TD
  i312["#312 Migrate existing legacy ReLiS data with verified reconciliation and controlled cutover"]:::blocked
  click i312 "https://github.com/geodes-sms/relis_next/issues/312"
  i319["#319 Deliver maintained user, developer, and tutorial documentation for ReLiS"]:::blocked
  click i319 "https://github.com/geodes-sms/relis_next/issues/319"
  i320["#320 Define English documentation audiences, navigation, ownership and maintenance"]:::blocked
  click i320 "https://github.com/geodes-sms/relis_next/issues/320"
  i321["#321 Write role-aware user reference and in-application help for implemented workflows"]:::blocked
  click i321 "https://github.com/geodes-sms/relis_next/issues/321"
  i322["#322 Write a reproducible developer onboarding and extension guide"]:::blocked
  click i322 "https://github.com/geodes-sms/relis_next/issues/322"
  i323["#323 Create reproducible end-to-end tutorials with synthetic review datasets"]:::blocked
  click i323 "https://github.com/geodes-sms/relis_next/issues/323"
  i312 -->|blocks| i319
  i319 -. contains .-> i320
  i319 -. contains .-> i321
  i319 -. contains .-> i322
  i319 -. contains .-> i323
  classDef completed fill:#d1fae5,color:#111827,stroke:#047857
  classDef blocked fill:#fee2e2,color:#111827,stroke:#b91c1c
  classDef open fill:#e0f2fe,color:#111827,stroke:#0369a1
  classDef retired fill:#e5e7eb,color:#111827,stroke:#4b5563
```
