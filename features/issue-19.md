<!-- relis-tracking:generated-docs:v1 -->
# Feature #19: Implement project database resolver

Automatically maintained from native GitHub issues and pull requests. Do not edit generated files.

[Feature index](index.md) · [Overview](../README.md) · [Progress](../progress.md)

[Source issue](https://github.com/geodes-sms/relis_next/issues/19). Solid edges block work; dotted edges contain children. Ordered execution is a readiness gate, not an invented blocking edge.

```mermaid
flowchart TD
  i18["#18 Prepare and Provision an Isolated Project Database Template"]:::blocked
  click i18 "https://github.com/geodes-sms/relis_next/issues/18"
  i19["#19 Implement project database resolver"]:::blocked
  click i19 "https://github.com/geodes-sms/relis_next/issues/19"
  i129["#129 [17.01] Inventory project registry and server-only resolver boundaries"]:::blocked
  click i129 "https://github.com/geodes-sms/relis_next/issues/129"
  i130["#130 [17.02] Resolve only trusted internal project IDs to isolated Prisma clients"]:::blocked
  click i130 "https://github.com/geodes-sms/relis_next/issues/130"
  i131["#131 [17.03] Reject non-ready and incompatible project databases before access"]:::blocked
  click i131 "https://github.com/geodes-sms/relis_next/issues/131"
  i132["#132 [17.04] Expose safe workspace status and explicit cache invalidation"]:::blocked
  click i132 "https://github.com/geodes-sms/relis_next/issues/132"
  i133["#133 [17.05] Define bounded client lifecycle and concurrency-safe cache behavior"]:::blocked
  click i133 "https://github.com/geodes-sms/relis_next/issues/133"
  i18 -->|blocks| i19
  i19 -. contains .-> i129
  i19 -. contains .-> i130
  i19 -. contains .-> i131
  i19 -. contains .-> i132
  i19 -. contains .-> i133
  classDef completed fill:#d1fae5,color:#111827,stroke:#047857
  classDef blocked fill:#fee2e2,color:#111827,stroke:#b91c1c
  classDef open fill:#e0f2fe,color:#111827,stroke:#0369a1
  classDef retired fill:#e5e7eb,color:#111827,stroke:#4b5563
```
