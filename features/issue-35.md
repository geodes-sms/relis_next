<!-- relis-tracking:generated-docs:v1 -->
# Feature #35: Implement Quality Assessment Assignment and Assessment Flow

Automatically maintained from native GitHub issues and pull requests. Do not edit generated files.

[Feature index](index.md) · [Overview](../README.md) · [Progress](../progress.md)

[Source issue](https://github.com/geodes-sms/relis_next/issues/35). Solid edges block work; dotted edges contain children. Ordered execution is a readiness gate, not an invented blocking edge.

```mermaid
flowchart TD
  i34["#34 Implement Screening Progress Dashboard and Agreement Statistics"]:::blocked
  click i34 "https://github.com/geodes-sms/relis_next/issues/34"
  i35["#35 Implement Quality Assessment Assignment and Assessment Flow"]:::blocked
  click i35 "https://github.com/geodes-sms/relis_next/issues/35"
  i236["#236 [33.01] Resolve current QA configuration and eligibility contracts"]:::blocked
  click i236 "https://github.com/geodes-sms/relis_next/issues/236"
  i237["#237 [33.02] Build Open/Closed QA workspace and read-only member access"]:::blocked
  click i237 "https://github.com/geodes-sms/relis_next/issues/237"
  i238["#238 [33.03] Preview eligible QA papers and manage assignment commands"]:::blocked
  click i238 "https://github.com/geodes-sms/relis_next/issues/238"
  i239["#239 [33.04] Distribute QA assignments evenly and persist the run"]:::blocked
  click i239 "https://github.com/geodes-sms/relis_next/issues/239"
  i240["#240 [33.05] Build the next-assignment QA form with partial saves"]:::blocked
  click i240 "https://github.com/geodes-sms/relis_next/issues/240"
  i241["#241 [33.06] Calculate server score and atomically complete QA assessment"]:::blocked
  click i241 "https://github.com/geodes-sms/relis_next/issues/241"
  i242["#242 [33.07] Implement QA tables, incomplete-score rendering and safe cancellation"]:::blocked
  click i242 "https://github.com/geodes-sms/relis_next/issues/242"
  i34 -->|blocks| i35
  i35 -. contains .-> i236
  i35 -. contains .-> i237
  i35 -. contains .-> i238
  i35 -. contains .-> i239
  i35 -. contains .-> i240
  i35 -. contains .-> i241
  i35 -. contains .-> i242
  classDef completed fill:#d1fae5,color:#111827,stroke:#047857
  classDef blocked fill:#fee2e2,color:#111827,stroke:#b91c1c
  classDef open fill:#e0f2fe,color:#111827,stroke:#0369a1
  classDef retired fill:#e5e7eb,color:#111827,stroke:#4b5563
```
