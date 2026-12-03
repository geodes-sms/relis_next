<!-- relis-tracking:generated-docs:v1 -->
# Feature #312: Migrate existing legacy ReLiS data with verified reconciliation and controlled cutover

Automatically maintained from native GitHub issues and pull requests. Do not edit generated files.

[Feature index](index.md) · [Overview](../README.md) · [Progress](../progress.md)

[Source issue](https://github.com/geodes-sms/relis_next/issues/312). Solid edges block work; dotted edges contain children. Ordered execution is a readiness gate, not an invented blocking edge.

```mermaid
flowchart TD
  i44["#44 Complete CI/CD and production deployment specification"]:::blocked
  click i44 "https://github.com/geodes-sms/relis_next/issues/44"
  i300["#300 [42.06] Rehearse deployment and recovery runbooks in an isolated environment"]:::blocked
  click i300 "https://github.com/geodes-sms/relis_next/issues/300"
  i312["#312 Migrate existing legacy ReLiS data with verified reconciliation and controlled cutover"]:::blocked
  click i312 "https://github.com/geodes-sms/relis_next/issues/312"
  i313["#313 Inventory legacy datasets and approve the source-to-target migration contract"]:::blocked
  click i313 "https://github.com/geodes-sms/relis_next/issues/313"
  i314["#314 Migrate legacy identity and Control data under an explicit credential policy"]:::blocked
  click i314 "https://github.com/geodes-sms/relis_next/issues/314"
  i315["#315 Convert legacy project protocol and dynamic configuration into fixed Project records"]:::blocked
  click i315 "https://github.com/geodes-sms/relis_next/issues/315"
  i316["#316 Migrate legacy bibliography, workflow results, and historical attribution"]:::blocked
  click i316 "https://github.com/geodes-sms/relis_next/issues/316"
  i317["#317 Build independent migration reconciliation and data-preservation acceptance checks"]:::blocked
  click i317 "https://github.com/geodes-sms/relis_next/issues/317"
  i318["#318 Rehearse existing-data cutover, interruption recovery, and rollback on disposable projects"]:::blocked
  click i318 "https://github.com/geodes-sms/relis_next/issues/318"
  i300 -->|blocks| i318
  i312 -. contains .-> i313
  i312 -. contains .-> i314
  i312 -. contains .-> i315
  i312 -. contains .-> i316
  i312 -. contains .-> i317
  i312 -. contains .-> i318
  i317 -->|blocks| i318
  i44 -->|blocks| i312
  i44 -. contains .-> i300
  classDef completed fill:#d1fae5,color:#111827,stroke:#047857
  classDef blocked fill:#fee2e2,color:#111827,stroke:#b91c1c
  classDef open fill:#e0f2fe,color:#111827,stroke:#0369a1
  classDef retired fill:#e5e7eb,color:#111827,stroke:#4b5563
```
