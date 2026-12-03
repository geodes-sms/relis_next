<!-- relis-tracking:generated-docs:v1 -->
# Feature #26: Implement audit and undo UI

Automatically maintained from native GitHub issues and pull requests. Do not edit generated files.

[Feature index](index.md) · [Overview](../README.md) · [Progress](../progress.md)

[Source issue](https://github.com/geodes-sms/relis_next/issues/26). Solid edges block work; dotted edges contain children. Ordered execution is a readiness gate, not an invented blocking edge.

```mermaid
flowchart TD
  i25["#25 Implement Project Paper List"]:::blocked
  click i25 "https://github.com/geodes-sms/relis_next/issues/25"
  i26["#26 Implement audit and undo UI"]:::blocked
  click i26 "https://github.com/geodes-sms/relis_next/issues/26"
  i175["#175 [22.02] Integrate recordAuditEvent with sensitive domain mutations"]:::blocked
  click i175 "https://github.com/geodes-sms/relis_next/issues/175"
  i176["#176 [22.03] Implement scoped audit search, detail and export"]:::blocked
  click i176 "https://github.com/geodes-sms/relis_next/issues/176"
  i177["#177 [22.04] Register compensating operations and explain eligibility"]:::blocked
  click i177 "https://github.com/geodes-sms/relis_next/issues/177"
  i178["#178 [22.05] Preview and execute authorized idempotent compensation"]:::blocked
  click i178 "https://github.com/geodes-sms/relis_next/issues/178"
  i179["#179 [22.06] Build Audit log and safe Undo centre with scoped context"]:::blocked
  click i179 "https://github.com/geodes-sms/relis_next/issues/179"
  i25 -->|blocks| i26
  i26 -. contains .-> i175
  i26 -. contains .-> i176
  i26 -. contains .-> i177
  i26 -. contains .-> i178
  i26 -. contains .-> i179
  classDef completed fill:#d1fae5,color:#111827,stroke:#047857
  classDef blocked fill:#fee2e2,color:#111827,stroke:#b91c1c
  classDef open fill:#e0f2fe,color:#111827,stroke:#0369a1
  classDef retired fill:#e5e7eb,color:#111827,stroke:#4b5563
```
