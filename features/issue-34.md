<!-- relis-tracking:generated-docs:v1 -->
# Feature #34: Implement Screening Progress Dashboard and Agreement Statistics

Automatically maintained from native GitHub issues and pull requests. Do not edit generated files.

[Feature index](index.md) · [Overview](../README.md) · [Progress](../progress.md)

[Source issue](https://github.com/geodes-sms/relis_next/issues/34). Solid edges block work; dotted edges contain children. Ordered execution is a readiness gate, not an invented blocking edge.

```mermaid
flowchart TD
  i33["#33 Implement Screening Conflict Resolution and Validation Workspaces"]:::blocked
  click i33 "https://github.com/geodes-sms/relis_next/issues/33"
  i34["#34 Implement Screening Progress Dashboard and Agreement Statistics"]:::blocked
  click i34 "https://github.com/geodes-sms/relis_next/issues/34"
  i229["#229 [32.01] Provide separate phase dashboard, progress and statistics read APIs"]:::blocked
  click i229 "https://github.com/geodes-sms/relis_next/issues/229"
  i230["#230 [32.02] Calculate active-assignment workload and distinct completion gauges"]:::blocked
  click i230 "https://github.com/geodes-sms/relis_next/issues/230"
  i231["#231 [32.03] Build personal/global cards and separate participant Progress pages"]:::blocked
  click i231 "https://github.com/geodes-sms/relis_next/issues/231"
  i232["#232 [32.04] Derive outcome, user-decision, historical-conflict and criteria statistics"]:::blocked
  click i232 "https://github.com/geodes-sms/relis_next/issues/232"
  i233["#233 [32.05] Capture original screening outcome and calculate validation matching"]:::blocked
  click i233 "https://github.com/geodes-sms/relis_next/issues/233"
  i234["#234 [32.06] Implement approved server-side Kappa with insufficient-data handling"]:::blocked
  click i234 "https://github.com/geodes-sms/relis_next/issues/234"
  i235["#235 [32.07] Refresh metrics after every relevant workflow change"]:::blocked
  click i235 "https://github.com/geodes-sms/relis_next/issues/235"
  i33 -->|blocks| i34
  i34 -. contains .-> i229
  i34 -. contains .-> i230
  i34 -. contains .-> i231
  i34 -. contains .-> i232
  i34 -. contains .-> i233
  i34 -. contains .-> i234
  i34 -. contains .-> i235
  classDef completed fill:#d1fae5,color:#111827,stroke:#047857
  classDef blocked fill:#fee2e2,color:#111827,stroke:#b91c1c
  classDef open fill:#e0f2fe,color:#111827,stroke:#0369a1
  classDef retired fill:#e5e7eb,color:#111827,stroke:#4b5563
```
