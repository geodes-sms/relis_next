<!-- relis-tracking:generated-docs:v1 -->
# Feature #7: Implement API app shell

Automatically maintained from native GitHub issues and pull requests. Do not edit generated files.

[Feature index](index.md) · [Overview](../README.md) · [Progress](../progress.md)

[Source issue](https://github.com/geodes-sms/relis_next/issues/7). Solid edges block work; dotted edges contain children. Ordered execution is a readiness gate, not an invented blocking edge.

```mermaid
flowchart TD
  i6["#6 Implement reusable project Prisma schema"]:::open
  click i6 "https://github.com/geodes-sms/relis_next/issues/6"
  i7["#7 Implement API app shell"]:::blocked
  click i7 "https://github.com/geodes-sms/relis_next/issues/7"
  i61["#61 [05.01] Verify the Hono baseline and preserve existing HTTP contracts"]:::blocked
  click i61 "https://github.com/geodes-sms/relis_next/issues/61"
  i62["#62 [05.02] Organize versioned routes and typed request validation"]:::blocked
  click i62 "https://github.com/geodes-sms/relis_next/issues/62"
  i63["#63 [05.03] Add request correlation, safe structured logging and stable errors"]:::blocked
  click i63 "https://github.com/geodes-sms/relis_next/issues/63"
  i64["#64 [05.04] Define authentication, authorization and project-context hooks"]:::blocked
  click i64 "https://github.com/geodes-sms/relis_next/issues/64"
  i65["#65 [05.05] Separate liveness from readiness and document the API contract surface"]:::blocked
  click i65 "https://github.com/geodes-sms/relis_next/issues/65"
  i174["#174 [22.01] Define the versioned audit-event contract for feature mutations"]:::blocked
  click i174 "https://github.com/geodes-sms/relis_next/issues/174"
  i6 -->|blocks| i7
  i7 -. contains .-> i174
  i7 -. contains .-> i61
  i7 -. contains .-> i62
  i7 -. contains .-> i63
  i7 -. contains .-> i64
  i7 -. contains .-> i65
  classDef completed fill:#d1fae5,color:#111827,stroke:#047857
  classDef blocked fill:#fee2e2,color:#111827,stroke:#b91c1c
  classDef open fill:#e0f2fe,color:#111827,stroke:#0369a1
  classDef retired fill:#e5e7eb,color:#111827,stroke:#4b5563
```
