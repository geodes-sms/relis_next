<!-- relis-tracking:generated-docs:v1 -->
# Feature #40: Implement Reporting Authors and Venues

Automatically maintained from native GitHub issues and pull requests. Do not edit generated files.

[Feature index](index.md) · [Overview](../README.md) · [Progress](../progress.md)

[Source issue](https://github.com/geodes-sms/relis_next/issues/40). Solid edges block work; dotted edges contain children. Ordered execution is a readiness gate, not an invented blocking edge.

```mermaid
flowchart TD
  i39["#39 Implement Classification Results and Reporting Charts"]:::blocked
  click i39 "https://github.com/geodes-sms/relis_next/issues/39"
  i40["#40 Implement Reporting Authors and Venues"]:::blocked
  click i40 "https://github.com/geodes-sms/relis_next/issues/40"
  i270["#270 [38.01] Define one reportable-paper predicate for reference reports"]:::blocked
  click i270 "https://github.com/geodes-sms/relis_next/issues/270"
  i271["#271 [38.02] Implement authorized reporting queries and table controls"]:::blocked
  click i271 "https://github.com/geodes-sms/relis_next/issues/271"
  i272["#272 [38.03] Calculate author appearances and first-author counts"]:::blocked
  click i272 "https://github.com/geodes-sms/relis_next/issues/272"
  i273["#273 [38.04] Calculate reporting Venue and year groups"]:::blocked
  click i273 "https://github.com/geodes-sms/relis_next/issues/273"
  i274["#274 [38.05] Build read-only Authors and Venues report pages"]:::blocked
  click i274 "https://github.com/geodes-sms/relis_next/issues/274"
  i39 -->|blocks| i40
  i40 -. contains .-> i270
  i40 -. contains .-> i271
  i40 -. contains .-> i272
  i40 -. contains .-> i273
  i40 -. contains .-> i274
  classDef completed fill:#d1fae5,color:#111827,stroke:#047857
  classDef blocked fill:#fee2e2,color:#111827,stroke:#b91c1c
  classDef open fill:#e0f2fe,color:#111827,stroke:#0369a1
  classDef retired fill:#e5e7eb,color:#111827,stroke:#4b5563
```
