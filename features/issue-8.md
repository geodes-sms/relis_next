<!-- relis-tracking:generated-docs:v1 -->
# Feature #8: Complete job queue and progress platform

Automatically maintained from native GitHub issues and pull requests. Do not edit generated files.

[Feature index](index.md) · [Overview](../README.md) · [Progress](../progress.md)

[Source issue](https://github.com/geodes-sms/relis_next/issues/8). Solid edges block work; dotted edges contain children. Ordered execution is a readiness gate, not an invented blocking edge.

```mermaid
flowchart TD
  i7["#7 Implement API app shell"]:::blocked
  click i7 "https://github.com/geodes-sms/relis_next/issues/7"
  i8["#8 Complete job queue and progress platform"]:::blocked
  click i8 "https://github.com/geodes-sms/relis_next/issues/8"
  i66["#66 [06.01] Verify worker baseline and resolve queue-backend selection"]:::blocked
  click i66 "https://github.com/geodes-sms/relis_next/issues/66"
  i67["#67 [06.02] Implement typed job commands and handler registration"]:::blocked
  click i67 "https://github.com/geodes-sms/relis_next/issues/67"
  i68["#68 [06.03] Persist scoped job metadata and observable lifecycle transitions"]:::blocked
  click i68 "https://github.com/geodes-sms/relis_next/issues/68"
  i69["#69 [06.04] Keep job payloads opaque and resolve trusted resources in the worker"]:::blocked
  click i69 "https://github.com/geodes-sms/relis_next/issues/69"
  i71["#71 [06.06] Prove retry, cancellation and worker recovery do not duplicate effects"]:::blocked
  click i71 "https://github.com/geodes-sms/relis_next/issues/71"
  i7 -->|blocks| i8
  i8 -. contains .-> i66
  i8 -. contains .-> i67
  i8 -. contains .-> i68
  i8 -. contains .-> i69
  i8 -. contains .-> i71
  classDef completed fill:#d1fae5,color:#111827,stroke:#047857
  classDef blocked fill:#fee2e2,color:#111827,stroke:#b91c1c
  classDef open fill:#e0f2fe,color:#111827,stroke:#0369a1
  classDef retired fill:#e5e7eb,color:#111827,stroke:#4b5563
```
