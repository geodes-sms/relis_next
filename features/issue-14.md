<!-- relis-tracking:generated-docs:v1 -->
# Feature #14: Implement Self-Service Profile and Account Preferences

Automatically maintained from native GitHub issues and pull requests. Do not edit generated files.

[Feature index](index.md) · [Overview](../README.md) · [Progress](../progress.md)

[Source issue](https://github.com/geodes-sms/relis_next/issues/14). Solid edges block work; dotted edges contain children. Ordered execution is a readiness gate, not an invented blocking edge.

```mermaid
flowchart TD
  i13["#13 Implement Password Change, Recovery, and Administrator Force Reset"]:::blocked
  click i13 "https://github.com/geodes-sms/relis_next/issues/13"
  i14["#14 Implement Self-Service Profile and Account Preferences"]:::blocked
  click i14 "https://github.com/geodes-sms/relis_next/issues/14"
  i99["#99 [12.01] Define the self-service profile allowlist and privilege boundaries"]:::blocked
  click i99 "https://github.com/geodes-sms/relis_next/issues/99"
  i100["#100 [12.02] Implement current-user profile reads and permitted updates"]:::blocked
  click i100 "https://github.com/geodes-sms/relis_next/issues/100"
  i101["#101 [12.03] Implement verified email replacement without premature address change"]:::blocked
  click i101 "https://github.com/geodes-sms/relis_next/issues/101"
  i102["#102 [12.04] Integrate validated profile image replacement and removal"]:::blocked
  click i102 "https://github.com/geodes-sms/relis_next/issues/102"
  i103["#103 [12.05] Build an accessible Account page and propagate supported preferences"]:::blocked
  click i103 "https://github.com/geodes-sms/relis_next/issues/103"
  i13 -->|blocks| i14
  i14 -. contains .-> i100
  i14 -. contains .-> i101
  i14 -. contains .-> i102
  i14 -. contains .-> i103
  i14 -. contains .-> i99
  classDef completed fill:#d1fae5,color:#111827,stroke:#047857
  classDef blocked fill:#fee2e2,color:#111827,stroke:#b91c1c
  classDef open fill:#e0f2fe,color:#111827,stroke:#0369a1
  classDef retired fill:#e5e7eb,color:#111827,stroke:#4b5563
```
