<!-- relis-tracking:generated-docs:v1 -->
# Feature #21: Implement Project Lifecycle, Project Cards, and Metadata Overview

Automatically maintained from native GitHub issues and pull requests. Do not edit generated files.

[Feature index](index.md) · [Overview](../README.md) · [Progress](../progress.md)

[Source issue](https://github.com/geodes-sms/relis_next/issues/21). Solid edges block work; dotted edges contain children. Ordered execution is a readiness gate, not an invented blocking edge.

```mermaid
flowchart TD
  i20["#20 Build the Native Project Protocol Wizard"]:::blocked
  click i20 "https://github.com/geodes-sms/relis_next/issues/20"
  i21["#21 Implement Project Lifecycle, Project Cards, and Metadata Overview"]:::blocked
  click i21 "https://github.com/geodes-sms/relis_next/issues/21"
  i141["#141 [19.01] Build authorized Projects tabs and include resumable drafts"]:::blocked
  click i141 "https://github.com/geodes-sms/relis_next/issues/141"
  i142["#142 [19.02] Implement shared project search, status filters and sorting"]:::blocked
  click i142 "https://github.com/geodes-sms/relis_next/issues/142"
  i143["#143 [19.03] Render accessible project cards and equivalent table actions"]:::blocked
  click i143 "https://github.com/geodes-sms/relis_next/issues/143"
  i144["#144 [19.04] Implement Project Details and immutable identity boundaries"]:::blocked
  click i144 "https://github.com/geodes-sms/relis_next/issues/144"
  i145["#145 [19.05] Implement audited publish, unpublish, archive and restore transitions"]:::blocked
  click i145 "https://github.com/geodes-sms/relis_next/issues/145"
  i146["#146 [19.06] Enforce safe provisioning failures and approved public read-only access"]:::blocked
  click i146 "https://github.com/geodes-sms/relis_next/issues/146"
  i326["#326 Preserve approved legacy project and protocol sharing"]:::blocked
  click i326 "https://github.com/geodes-sms/relis_next/issues/326"
  i146 -->|blocks| i326
  i20 -->|blocks| i21
  i21 -. contains .-> i141
  i21 -. contains .-> i142
  i21 -. contains .-> i143
  i21 -. contains .-> i144
  i21 -. contains .-> i145
  i21 -. contains .-> i146
  i21 -. contains .-> i326
  classDef completed fill:#d1fae5,color:#111827,stroke:#047857
  classDef blocked fill:#fee2e2,color:#111827,stroke:#b91c1c
  classDef open fill:#e0f2fe,color:#111827,stroke:#0369a1
  classDef retired fill:#e5e7eb,color:#111827,stroke:#4b5563
```
