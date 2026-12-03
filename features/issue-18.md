<!-- relis-tracking:generated-docs:v1 -->
# Feature #18: Prepare and Provision an Isolated Project Database Template

Automatically maintained from native GitHub issues and pull requests. Do not edit generated files.

[Feature index](index.md) · [Overview](../README.md) · [Progress](../progress.md)

[Source issue](https://github.com/geodes-sms/relis_next/issues/18). Solid edges block work; dotted edges contain children. Ordered execution is a readiness gate, not an invented blocking edge.

```mermaid
flowchart TD
  i17["#17 Implement Project Context, Roles, and Membership"]:::blocked
  click i17 "https://github.com/geodes-sms/relis_next/issues/17"
  i18["#18 Prepare and Provision an Isolated Project Database Template"]:::blocked
  click i18 "https://github.com/geodes-sms/relis_next/issues/18"
  i56["#56 [04.01] Inventory project-runtime entities and lifecycle contracts"]:::open
  click i56 "https://github.com/geodes-sms/relis_next/issues/56"
  i123["#123 [16.01] Prepare a clean versioned Project template outside user creation"]:::blocked
  click i123 "https://github.com/geodes-sms/relis_next/issues/123"
  i124["#124 [16.02] Persist idempotent provisioning requests and UUID-derived targets"]:::blocked
  click i124 "https://github.com/geodes-sms/relis_next/issues/124"
  i125["#125 [16.03] Clone or reuse one Project database and verify compatibility"]:::blocked
  click i125 "https://github.com/geodes-sms/relis_next/issues/125"
  i126["#126 [16.04] Enforce schema-free end-user creation and metadata-only protocol writes"]:::blocked
  click i126 "https://github.com/geodes-sms/relis_next/issues/126"
  i127["#127 [16.05] Record provisioning release, progress, retries and safe audit outcomes"]:::blocked
  click i127 "https://github.com/geodes-sms/relis_next/issues/127"
  i17 -->|blocks| i18
  i18 -. contains .-> i123
  i18 -. contains .-> i124
  i18 -. contains .-> i125
  i18 -. contains .-> i126
  i18 -. contains .-> i127
  i56 -->|blocks| i123
  classDef completed fill:#d1fae5,color:#111827,stroke:#047857
  classDef blocked fill:#fee2e2,color:#111827,stroke:#b91c1c
  classDef open fill:#e0f2fe,color:#111827,stroke:#0369a1
  classDef retired fill:#e5e7eb,color:#111827,stroke:#4b5563
```
