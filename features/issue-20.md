<!-- relis-tracking:generated-docs:v1 -->
# Feature #20: Build the Native Project Protocol Wizard

Automatically maintained from native GitHub issues and pull requests. Do not edit generated files.

[Feature index](index.md) · [Overview](../README.md) · [Progress](../progress.md)

[Source issue](https://github.com/geodes-sms/relis_next/issues/20). Solid edges block work; dotted edges contain children. Ordered execution is a readiness gate, not an invented blocking edge.

```mermaid
flowchart TD
  i19["#19 Implement project database resolver"]:::blocked
  click i19 "https://github.com/geodes-sms/relis_next/issues/19"
  i20["#20 Build the Native Project Protocol Wizard"]:::blocked
  click i20 "https://github.com/geodes-sms/relis_next/issues/20"
  i81["#81 [08.04] Seed a synthetic demo through the normal project creation flow"]:::blocked
  click i81 "https://github.com/geodes-sms/relis_next/issues/81"
  i128["#128 [16.06] Gate activation on verified clone and persisted protocol v1"]:::blocked
  click i128 "https://github.com/geodes-sms/relis_next/issues/128"
  i134["#134 [18.01] Define the complete shared ProjectCreationDraft contract and wizard fields"]:::blocked
  click i134 "https://github.com/geodes-sms/relis_next/issues/134"
  i135["#135 [18.02] Implement safe versioned JSON import and portable configuration export"]:::blocked
  click i135 "https://github.com/geodes-sms/relis_next/issues/135"
  i136["#136 [18.03] Implement owner-scoped autosaved resumable drafts and cross-step validation"]:::blocked
  click i136 "https://github.com/geodes-sms/relis_next/issues/136"
  i137["#137 [18.04] Submit one transactional idempotent project-creation command"]:::blocked
  click i137 "https://github.com/geodes-sms/relis_next/issues/137"
  i138["#138 [18.05] Persist normalized initial protocol v1 after verified template cloning"]:::blocked
  click i138 "https://github.com/geodes-sms/relis_next/issues/138"
  i139["#139 [18.06] Expose safe provisioning status and activate only after complete v1"]:::blocked
  click i139 "https://github.com/geodes-sms/relis_next/issues/139"
  i140["#140 [18.07] Prove end-to-end creation idempotency and recovery across boundaries"]:::blocked
  click i140 "https://github.com/geodes-sms/relis_next/issues/140"
  i128 -->|blocks| i139
  i138 -->|blocks| i128
  i139 -->|blocks| i140
  i140 -->|blocks| i81
  i19 -->|blocks| i20
  i20 -. contains .-> i128
  i20 -. contains .-> i134
  i20 -. contains .-> i135
  i20 -. contains .-> i136
  i20 -. contains .-> i137
  i20 -. contains .-> i138
  i20 -. contains .-> i139
  i20 -. contains .-> i140
  i20 -. contains .-> i81
  classDef completed fill:#d1fae5,color:#111827,stroke:#047857
  classDef blocked fill:#fee2e2,color:#111827,stroke:#b91c1c
  classDef open fill:#e0f2fe,color:#111827,stroke:#0369a1
  classDef retired fill:#e5e7eb,color:#111827,stroke:#4b5563
```
