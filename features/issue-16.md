<!-- relis-tracking:generated-docs:v1 -->
# Feature #16: Implement Administrator User Directory and Account Lifecycle Management

Automatically maintained from native GitHub issues and pull requests. Do not edit generated files.

[Feature index](index.md) · [Overview](../README.md) · [Progress](../progress.md)

[Source issue](https://github.com/geodes-sms/relis_next/issues/16). Solid edges block work; dotted edges contain children. Ordered execution is a readiness gate, not an invented blocking edge.

```mermaid
flowchart TD
  i15["#15 Implement Google OpenID Connect Sign-In"]:::blocked
  click i15 "https://github.com/geodes-sms/relis_next/issues/15"
  i16["#16 Implement Administrator User Directory and Account Lifecycle Management"]:::blocked
  click i16 "https://github.com/geodes-sms/relis_next/issues/16"
  i110["#110 [13.01] Implement Application Administrator-only directory and account commands"]:::blocked
  click i110 "https://github.com/geodes-sms/relis_next/issues/110"
  i111["#111 [13.02] Protect the final active Application Administrator under concurrency"]:::blocked
  click i111 "https://github.com/geodes-sms/relis_next/issues/111"
  i112["#112 [13.03] Implement reversible archival and block new activity"]:::blocked
  click i112 "https://github.com/geodes-sms/relis_next/issues/112"
  i113["#113 [13.04] Integrate secure administrator force-reset action"]:::blocked
  click i113 "https://github.com/geodes-sms/relis_next/issues/113"
  i114["#114 [13.05] Build paginated user directory and high-impact confirmations"]:::blocked
  click i114 "https://github.com/geodes-sms/relis_next/issues/114"
  i115["#115 [13.06] Audit administrator changes and preserve historical attribution"]:::blocked
  click i115 "https://github.com/geodes-sms/relis_next/issues/115"
  i15 -->|blocks| i16
  i16 -. contains .-> i110
  i16 -. contains .-> i111
  i16 -. contains .-> i112
  i16 -. contains .-> i113
  i16 -. contains .-> i114
  i16 -. contains .-> i115
  classDef completed fill:#d1fae5,color:#111827,stroke:#047857
  classDef blocked fill:#fee2e2,color:#111827,stroke:#b91c1c
  classDef open fill:#e0f2fe,color:#111827,stroke:#0369a1
  classDef retired fill:#e5e7eb,color:#111827,stroke:#4b5563
```
