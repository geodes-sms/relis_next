<!-- relis-tracking:generated-docs:v1 -->
# Feature #38: Implement the data extraction dashbord and progess

Automatically maintained from native GitHub issues and pull requests. Do not edit generated files.

[Feature index](index.md) · [Overview](../README.md) · [Progress](../progress.md)

[Source issue](https://github.com/geodes-sms/relis_next/issues/38). Solid edges block work; dotted edges contain children. Ordered execution is a readiness gate, not an invented blocking edge.

```mermaid
flowchart TD
  i37["#37 Implement Classification Assignment and Classification Workspace"]:::blocked
  click i37 "https://github.com/geodes-sms/relis_next/issues/37"
  i38["#38 Implement the data extraction dashbord and progess"]:::blocked
  click i38 "https://github.com/geodes-sms/relis_next/issues/38"
  i257["#257 [36.01] Provide isolated dashboard and detailed progress read APIs"]:::blocked
  click i257 "https://github.com/geodes-sms/relis_next/issues/257"
  i258["#258 [36.02] Calculate personal active-assignment completion"]:::blocked
  click i258 "https://github.com/geodes-sms/relis_next/issues/258"
  i259["#259 [36.03] Calculate global eligible-paper completion"]:::blocked
  click i259 "https://github.com/geodes-sms/relis_next/issues/259"
  i260["#260 [36.04] Render My/Overall cards and participant/Total progress bars"]:::blocked
  click i260 "https://github.com/geodes-sms/relis_next/issues/260"
  i261["#261 [36.05] Integrate reassignment confirmation with progress refresh"]:::blocked
  click i261 "https://github.com/geodes-sms/relis_next/issues/261"
  i262["#262 [36.06] Connect dashboard actions and read-only Results placeholder"]:::blocked
  click i262 "https://github.com/geodes-sms/relis_next/issues/262"
  i336["#336 Preserve classification validation assignments and outcomes"]:::blocked
  click i336 "https://github.com/geodes-sms/relis_next/issues/336"
  i337["#337 Preserve excluding, editing and restoring papers during classification"]:::blocked
  click i337 "https://github.com/geodes-sms/relis_next/issues/337"
  i336 -->|blocks| i262
  i337 -->|blocks| i262
  i37 -->|blocks| i38
  i37 -. contains .-> i336
  i37 -. contains .-> i337
  i38 -. contains .-> i257
  i38 -. contains .-> i258
  i38 -. contains .-> i259
  i38 -. contains .-> i260
  i38 -. contains .-> i261
  i38 -. contains .-> i262
  classDef completed fill:#d1fae5,color:#111827,stroke:#047857
  classDef blocked fill:#fee2e2,color:#111827,stroke:#b91c1c
  classDef open fill:#e0f2fe,color:#111827,stroke:#0369a1
  classDef retired fill:#e5e7eb,color:#111827,stroke:#4b5563
```
