<!-- relis-tracking:generated-docs:v1 -->
# Feature #13: Implement Password Change, Recovery, and Administrator Force Reset

Automatically maintained from native GitHub issues and pull requests. Do not edit generated files.

[Feature index](index.md) · [Overview](../README.md) · [Progress](../progress.md)

[Source issue](https://github.com/geodes-sms/relis_next/issues/13). Solid edges block work; dotted edges contain children. Ordered execution is a readiness gate, not an invented blocking edge.

```mermaid
flowchart TD
  i12["#12 Implement Registration and Email Verification"]:::blocked
  click i12 "https://github.com/geodes-sms/relis_next/issues/12"
  i13["#13 Implement Password Change, Recovery, and Administrator Force Reset"]:::blocked
  click i13 "https://github.com/geodes-sms/relis_next/issues/13"
  i94["#94 [11.01] Implement current-password-confirmed self-service password change"]:::blocked
  click i94 "https://github.com/geodes-sms/relis_next/issues/94"
  i95["#95 [11.02] Implement single-use password recovery token lifecycle"]:::blocked
  click i95 "https://github.com/geodes-sms/relis_next/issues/95"
  i96["#96 [11.03] Implement administrator-triggered secure reset without credential exposure"]:::blocked
  click i96 "https://github.com/geodes-sms/relis_next/issues/96"
  i97["#97 [11.04] Revoke all prior sessions after successful credential change or reset"]:::blocked
  click i97 "https://github.com/geodes-sms/relis_next/issues/97"
  i98["#98 [11.05] Build English password-change, recovery and reset screens"]:::blocked
  click i98 "https://github.com/geodes-sms/relis_next/issues/98"
  i325["#325 Provide shared transactional account mail for registration, recovery and invitations"]:::blocked
  click i325 "https://github.com/geodes-sms/relis_next/issues/325"
  i12 -->|blocks| i13
  i12 -. contains .-> i325
  i13 -. contains .-> i94
  i13 -. contains .-> i95
  i13 -. contains .-> i96
  i13 -. contains .-> i97
  i13 -. contains .-> i98
  i325 -->|blocks| i94
  classDef completed fill:#d1fae5,color:#111827,stroke:#047857
  classDef blocked fill:#fee2e2,color:#111827,stroke:#b91c1c
  classDef open fill:#e0f2fe,color:#111827,stroke:#0369a1
  classDef retired fill:#e5e7eb,color:#111827,stroke:#4b5563
```
