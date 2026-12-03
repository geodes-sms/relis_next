<!-- relis-tracking:generated-docs:v1 -->
# Feature #5: Create control Prisma schema

Automatically maintained from native GitHub issues and pull requests. Do not edit generated files.

[Feature index](index.md) · [Overview](../README.md) · [Progress](../progress.md)

[Source issue](https://github.com/geodes-sms/relis_next/issues/5). Solid edges block work; dotted edges contain children. Ordered execution is a readiness gate, not an invented blocking edge.

```mermaid
flowchart TD
  i4["#4 Add Docker Compose local stack"]:::completed
  click i4 "https://github.com/geodes-sms/relis_next/issues/4"
  i5["#5 Create control Prisma schema"]:::completed
  click i5 "https://github.com/geodes-sms/relis_next/issues/5"
  i51["#51 [03.01] Verify the database package baseline and schema-tooling entry points"]:::completed
  click i51 "https://github.com/geodes-sms/relis_next/issues/51"
  i52["#52 [03.02] Consolidate Control DB consumer contracts and data invariants"]:::completed
  click i52 "https://github.com/geodes-sms/relis_next/issues/52"
  i53["#53 [03.03] Resolve project-role vocabulary before Control schema constraints"]:::completed
  click i53 "https://github.com/geodes-sms/relis_next/issues/53"
  i54["#54 [03.04] Implement versioned Control schema, migrations and generated client"]:::completed
  click i54 "https://github.com/geodes-sms/relis_next/issues/54"
  i55["#55 [03.05] Expose typed Control repositories without raw database access"]:::completed
  click i55 "https://github.com/geodes-sms/relis_next/issues/55"
  i4 -->|blocks| i5
  i5 -. contains .-> i51
  i5 -. contains .-> i52
  i5 -. contains .-> i53
  i5 -. contains .-> i54
  i5 -. contains .-> i55
  classDef completed fill:#d1fae5,color:#111827,stroke:#047857
  classDef blocked fill:#fee2e2,color:#111827,stroke:#b91c1c
  classDef open fill:#e0f2fe,color:#111827,stroke:#0369a1
  classDef retired fill:#e5e7eb,color:#111827,stroke:#4b5563
```
