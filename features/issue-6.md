<!-- relis-tracking:generated-docs:v1 -->
# Feature #6: Implement reusable project Prisma schema

Automatically maintained from native GitHub issues and pull requests. Do not edit generated files.

[Feature index](index.md) · [Overview](../README.md) · [Progress](../progress.md)

[Source issue](https://github.com/geodes-sms/relis_next/issues/6). Solid edges block work; dotted edges contain children. Ordered execution is a readiness gate, not an invented blocking edge.

```mermaid
flowchart TD
  i5["#5 Create control Prisma schema"]:::completed
  click i5 "https://github.com/geodes-sms/relis_next/issues/5"
  i6["#6 Implement reusable project Prisma schema"]:::open
  click i6 "https://github.com/geodes-sms/relis_next/issues/6"
  i56["#56 [04.01] Inventory project-runtime entities and lifecycle contracts"]:::open
  click i56 "https://github.com/geodes-sms/relis_next/issues/56"
  i57["#57 [04.02] Add the reusable Project schema and static migration stream"]:::blocked
  click i57 "https://github.com/geodes-sms/relis_next/issues/57"
  i58["#58 [04.03] Model dynamic protocol categories and dependencies as fixed records"]:::blocked
  click i58 "https://github.com/geodes-sms/relis_next/issues/58"
  i59["#59 [04.04] Expose typed project repositories and compatibility guards"]:::blocked
  click i59 "https://github.com/geodes-sms/relis_next/issues/59"
  i60["#60 [04.05] Verify schema reuse across isolated databases and template compatibility"]:::blocked
  click i60 "https://github.com/geodes-sms/relis_next/issues/60"
  i5 -->|blocks| i6
  i6 -. contains .-> i56
  i6 -. contains .-> i57
  i6 -. contains .-> i58
  i6 -. contains .-> i59
  i6 -. contains .-> i60
  classDef completed fill:#d1fae5,color:#111827,stroke:#047857
  classDef blocked fill:#fee2e2,color:#111827,stroke:#b91c1c
  classDef open fill:#e0f2fe,color:#111827,stroke:#0369a1
  classDef retired fill:#e5e7eb,color:#111827,stroke:#4b5563
```
