<!-- relis-tracking:generated-docs:v1 -->
# Feature #36: Implement QA Results, Low-quality Exclusion, and Progress

Automatically maintained from native GitHub issues and pull requests. Do not edit generated files.

[Feature index](index.md) · [Overview](../README.md) · [Progress](../progress.md)

[Source issue](https://github.com/geodes-sms/relis_next/issues/36). Solid edges block work; dotted edges contain children. Ordered execution is a readiness gate, not an invented blocking edge.

```mermaid
flowchart TD
  i35["#35 Implement Quality Assessment Assignment and Assessment Flow"]:::blocked
  click i35 "https://github.com/geodes-sms/relis_next/issues/35"
  i36["#36 Implement QA Results, Low-quality Exclusion, and Progress"]:::blocked
  click i36 "https://github.com/geodes-sms/relis_next/issues/36"
  i243["#243 [34.01] Calculate QA scores, cut-off status and separate progress read models"]:::blocked
  click i243 "https://github.com/geodes-sms/relis_next/issues/243"
  i244["#244 [34.02] Build QA dashboard, participant progress and results table"]:::blocked
  click i244 "https://github.com/geodes-sms/relis_next/issues/244"
  i245["#245 [34.03] Reuse assessment details and truthful completion indicators"]:::blocked
  click i245 "https://github.com/geodes-sms/relis_next/issues/245"
  i246["#246 [34.04] Preview exact eligible low-quality bulk exclusion set"]:::blocked
  click i246 "https://github.com/geodes-sms/relis_next/issues/246"
  i247["#247 [34.05] Confirm the previewed bulk exclusion atomically and audit each paper"]:::blocked
  click i247 "https://github.com/geodes-sms/relis_next/issues/247"
  i248["#248 [34.06] Verify QA exclusion, reversal and validation consistency"]:::blocked
  click i248 "https://github.com/geodes-sms/relis_next/issues/248"
  i334["#334 Preserve independent quality-assessment validation"]:::blocked
  click i334 "https://github.com/geodes-sms/relis_next/issues/334"
  i335["#335 Preserve individual low-quality exclusion and reversal"]:::blocked
  click i335 "https://github.com/geodes-sms/relis_next/issues/335"
  i247 -->|blocks| i334
  i247 -->|blocks| i335
  i334 -->|blocks| i248
  i335 -->|blocks| i248
  i35 -->|blocks| i36
  i36 -. contains .-> i243
  i36 -. contains .-> i244
  i36 -. contains .-> i245
  i36 -. contains .-> i246
  i36 -. contains .-> i247
  i36 -. contains .-> i248
  i36 -. contains .-> i334
  i36 -. contains .-> i335
  classDef completed fill:#d1fae5,color:#111827,stroke:#047857
  classDef blocked fill:#fee2e2,color:#111827,stroke:#b91c1c
  classDef open fill:#e0f2fe,color:#111827,stroke:#0369a1
  classDef retired fill:#e5e7eb,color:#111827,stroke:#4b5563
```
