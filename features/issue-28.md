<!-- relis-tracking:generated-docs:v1 -->
# Feature #28: Implement Venue Directory

Automatically maintained from native GitHub issues and pull requests. Do not edit generated files.

[Feature index](index.md) · [Overview](../README.md) · [Progress](../progress.md)

[Source issue](https://github.com/geodes-sms/relis_next/issues/28). Solid edges block work; dotted edges contain children. Ordered execution is a readiness gate, not an invented blocking edge.

```mermaid
flowchart TD
  i27["#27 Implement Authors and Affiliations Directory"]:::blocked
  click i27 "https://github.com/geodes-sms/relis_next/issues/27"
  i28["#28 Implement Venue Directory"]:::blocked
  click i28 "https://github.com/geodes-sms/relis_next/issues/28"
  i186["#186 [26.01] Reuse Venue and optional Paper reference in the fixed Project schema"]:::blocked
  click i186 "https://github.com/geodes-sms/relis_next/issues/186"
  i187["#187 [26.02] Implement authorized venue list and CRUD commands"]:::blocked
  click i187 "https://github.com/geodes-sms/relis_next/issues/187"
  i188["#188 [26.03] Build searchable paginated sortable Venues table"]:::blocked
  click i188 "https://github.com/geodes-sms/relis_next/issues/188"
  i189["#189 [26.04] Implement inline Venue Edit mode and new-row validation"]:::blocked
  click i189 "https://github.com/geodes-sms/relis_next/issues/189"
  i190["#190 [26.05] Guard referenced Venue deletion and preserve shared attribution"]:::blocked
  click i190 "https://github.com/geodes-sms/relis_next/issues/190"
  i27 -->|blocks| i28
  i28 -. contains .-> i186
  i28 -. contains .-> i187
  i28 -. contains .-> i188
  i28 -. contains .-> i189
  i28 -. contains .-> i190
  classDef completed fill:#d1fae5,color:#111827,stroke:#047857
  classDef blocked fill:#fee2e2,color:#111827,stroke:#b91c1c
  classDef open fill:#e0f2fe,color:#111827,stroke:#0369a1
  classDef retired fill:#e5e7eb,color:#111827,stroke:#4b5563
```
