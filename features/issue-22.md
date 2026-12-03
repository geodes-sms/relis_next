<!-- relis-tracking:generated-docs:v1 -->
# Feature #22: Implement Project Workspace Navigation and Home Dashboard

Automatically maintained from native GitHub issues and pull requests. Do not edit generated files.

[Feature index](index.md) · [Overview](../README.md) · [Progress](../progress.md)

[Source issue](https://github.com/geodes-sms/relis_next/issues/22). Solid edges block work; dotted edges contain children. Ordered execution is a readiness gate, not an invented blocking edge.

```mermaid
flowchart TD
  i21["#21 Implement Project Lifecycle, Project Cards, and Metadata Overview"]:::blocked
  click i21 "https://github.com/geodes-sms/relis_next/issues/21"
  i22["#22 Implement Project Workspace Navigation and Home Dashboard"]:::blocked
  click i22 "https://github.com/geodes-sms/relis_next/issues/22"
  i70["#70 [06.05] Build scoped Jobs UI and reusable lifecycle status components"]:::blocked
  click i70 "https://github.com/geodes-sms/relis_next/issues/70"
  i76["#76 [07.05] Build reusable upload lifecycle UI and artifact cards"]:::blocked
  click i76 "https://github.com/geodes-sms/relis_next/issues/76"
  i81["#81 [08.04] Seed a synthetic demo through the normal project creation flow"]:::blocked
  click i81 "https://github.com/geodes-sms/relis_next/issues/81"
  i147["#147 [20.01] Integrate persistent global and project application shell"]:::blocked
  click i147 "https://github.com/geodes-sms/relis_next/issues/147"
  i148["#148 [20.02] Provide authorized project-shell data and action capabilities"]:::blocked
  click i148 "https://github.com/geodes-sms/relis_next/issues/148"
  i149["#149 [20.03] Build module-aware navigation with enforced access boundaries"]:::blocked
  click i149 "https://github.com/geodes-sms/relis_next/issues/149"
  i150["#150 [20.04] Build Project Home identity, owner and participant overview"]:::blocked
  click i150 "https://github.com/geodes-sms/relis_next/issues/150"
  i151["#151 [20.05] Render configured workflow rows with placeholders and restricted actions"]:::blocked
  click i151 "https://github.com/geodes-sms/relis_next/issues/151"
  i152["#152 [20.06] Isolate project-switch state and handle unavailable workspaces safely"]:::blocked
  click i152 "https://github.com/geodes-sms/relis_next/issues/152"
  i327["#327 Preserve the legacy demo entry point using an isolated seeded project"]:::blocked
  click i327 "https://github.com/geodes-sms/relis_next/issues/327"
  i152 -->|blocks| i327
  i152 -->|blocks| i70
  i152 -->|blocks| i76
  i21 -->|blocks| i22
  i22 -. contains .-> i147
  i22 -. contains .-> i148
  i22 -. contains .-> i149
  i22 -. contains .-> i150
  i22 -. contains .-> i151
  i22 -. contains .-> i152
  i22 -. contains .-> i327
  i22 -. contains .-> i70
  i22 -. contains .-> i76
  i81 -->|blocks| i327
  classDef completed fill:#d1fae5,color:#111827,stroke:#047857
  classDef blocked fill:#fee2e2,color:#111827,stroke:#b91c1c
  classDef open fill:#e0f2fe,color:#111827,stroke:#0369a1
  classDef retired fill:#e5e7eb,color:#111827,stroke:#4b5563
```
