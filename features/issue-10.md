<!-- relis-tracking:generated-docs:v1 -->
# Feature #10: Seed installation and demo data

Automatically maintained from native GitHub issues and pull requests. Do not edit generated files.

[Feature index](index.md) · [Overview](../README.md) · [Progress](../progress.md)

[Source issue](https://github.com/geodes-sms/relis_next/issues/10). Solid edges block work; dotted edges contain children. Ordered execution is a readiness gate, not an invented blocking edge.

```mermaid
flowchart TD
  i9["#9 Implement upload/storage service"]:::blocked
  click i9 "https://github.com/geodes-sms/relis_next/issues/9"
  i10["#10 Seed installation and demo data"]:::blocked
  click i10 "https://github.com/geodes-sms/relis_next/issues/10"
  i78["#78 [08.01] Implement installation status, validation and concurrency guards"]:::blocked
  click i78 "https://github.com/geodes-sms/relis_next/issues/78"
  i79["#79 [08.02] Create the initial Control plane and first administrator atomically"]:::blocked
  click i79 "https://github.com/geodes-sms/relis_next/issues/79"
  i80["#80 [08.03] Build protected first-run setup and one-time completion UI"]:::blocked
  click i80 "https://github.com/geodes-sms/relis_next/issues/80"
  i82["#82 [08.05] Verify protected installation and setup audit records"]:::blocked
  click i82 "https://github.com/geodes-sms/relis_next/issues/82"
  i83["#83 [09.01] Implement versioned asynchronous scrypt credential handling"]:::blocked
  click i83 "https://github.com/geodes-sms/relis_next/issues/83"
  i10 -. contains .-> i78
  i10 -. contains .-> i79
  i10 -. contains .-> i80
  i10 -. contains .-> i82
  i10 -. contains .-> i83
  i83 -->|blocks| i79
  i9 -->|blocks| i10
  classDef completed fill:#d1fae5,color:#111827,stroke:#047857
  classDef blocked fill:#fee2e2,color:#111827,stroke:#b91c1c
  classDef open fill:#e0f2fe,color:#111827,stroke:#0369a1
  classDef retired fill:#e5e7eb,color:#111827,stroke:#4b5563
```
