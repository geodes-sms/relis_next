<!-- relis-tracking:generated-docs:v1 -->
# Feature #17: Implement Project Context, Roles, and Membership

Automatically maintained from native GitHub issues and pull requests. Do not edit generated files.

[Feature index](index.md) · [Overview](../README.md) · [Progress](../progress.md)

[Source issue](https://github.com/geodes-sms/relis_next/issues/17). Solid edges block work; dotted edges contain children. Ordered execution is a readiness gate, not an invented blocking edge.

```mermaid
flowchart TD
  i16["#16 Implement Administrator User Directory and Account Lifecycle Management"]:::blocked
  click i16 "https://github.com/geodes-sms/relis_next/issues/16"
  i17["#17 Implement Project Context, Roles, and Membership"]:::blocked
  click i17 "https://github.com/geodes-sms/relis_next/issues/17"
  i116["#116 [15.01] Enforce URL-based project context and current membership policy"]:::blocked
  click i116 "https://github.com/geodes-sms/relis_next/issues/116"
  i117["#117 [15.02] Implement Team listing, exact account lookup and existing-member addition"]:::blocked
  click i117 "https://github.com/geodes-sms/relis_next/issues/117"
  i118["#118 [15.03] Create role-bound invitations and asynchronous delivery"]:::blocked
  click i118 "https://github.com/geodes-sms/relis_next/issues/118"
  i119["#119 [15.04] Accept invitations with verified email ownership and atomic membership creation"]:::blocked
  click i119 "https://github.com/geodes-sms/relis_next/issues/119"
  i120["#120 [15.05] Enforce membership/invitation uniqueness and safe resend cancellation"]:::blocked
  click i120 "https://github.com/geodes-sms/relis_next/issues/120"
  i121["#121 [15.06] Implement role changes, removal and explicit restoration with history safety"]:::blocked
  click i121 "https://github.com/geodes-sms/relis_next/issues/121"
  i122["#122 [15.07] Keep identity and membership authority exclusively in Control DB"]:::blocked
  click i122 "https://github.com/geodes-sms/relis_next/issues/122"
  i325["#325 Provide shared transactional account mail for registration, recovery and invitations"]:::blocked
  click i325 "https://github.com/geodes-sms/relis_next/issues/325"
  i16 -->|blocks| i17
  i17 -. contains .-> i116
  i17 -. contains .-> i117
  i17 -. contains .-> i118
  i17 -. contains .-> i119
  i17 -. contains .-> i120
  i17 -. contains .-> i121
  i17 -. contains .-> i122
  i325 -->|blocks| i118
  classDef completed fill:#d1fae5,color:#111827,stroke:#047857
  classDef blocked fill:#fee2e2,color:#111827,stroke:#b91c1c
  classDef open fill:#e0f2fe,color:#111827,stroke:#0369a1
  classDef retired fill:#e5e7eb,color:#111827,stroke:#4b5563
```
