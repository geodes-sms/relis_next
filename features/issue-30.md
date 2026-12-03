<!-- relis-tracking:generated-docs:v1 -->
# Feature #30: Provide one CSV Import page organised into progressive sections

Automatically maintained from native GitHub issues and pull requests. Do not edit generated files.

[Feature index](index.md) · [Overview](../README.md) · [Progress](../progress.md)

[Source issue](https://github.com/geodes-sms/relis_next/issues/30). Solid edges block work; dotted edges contain children. Ordered execution is a readiness gate, not an invented blocking edge.

```mermaid
flowchart TD
  i29["#29 Implement Secure Import Storage and Project Job Progress"]:::blocked
  click i29 "https://github.com/geodes-sms/relis_next/issues/29"
  i30["#30 Provide one CSV Import page organised into progressive sections"]:::blocked
  click i30 "https://github.com/geodes-sms/relis_next/issues/30"
  i198["#198 [28.01] Inspect queued CSV and configure parsing options"]:::blocked
  click i198 "https://github.com/geodes-sms/relis_next/issues/198"
  i199["#199 [28.02] Implement limited preview and required Title column mapping"]:::blocked
  click i199 "https://github.com/geodes-sms/relis_next/issues/199"
  i200["#200 [28.03] Apply independent active Source and Strategy selections to CSV batch"]:::blocked
  click i200 "https://github.com/geodes-sms/relis_next/issues/200"
  i201["#201 [28.04] Validate all rows and require explicit ignore-invalid choice"]:::blocked
  click i201 "https://github.com/geodes-sms/relis_next/issues/201"
  i202["#202 [28.05] Persist CSV configuration and enqueue one idempotent commit job"]:::blocked
  click i202 "https://github.com/geodes-sms/relis_next/issues/202"
  i203["#203 [28.06] Reparse and atomically commit valid CSV papers with generated keys"]:::blocked
  click i203 "https://github.com/geodes-sms/relis_next/issues/203"
  i204["#204 [28.07] Persist accurate CSV result counts and ignored-row reasons"]:::blocked
  click i204 "https://github.com/geodes-sms/relis_next/issues/204"
  i205["#205 [28.08] Implement CSV cancellation, cleanup and resumable server-state UI"]:::blocked
  click i205 "https://github.com/geodes-sms/relis_next/issues/205"
  i330["#330 Preserve shared bibliographic duplicate detection and import decisions"]:::blocked
  click i330 "https://github.com/geodes-sms/relis_next/issues/330"
  i331["#331 Wire committed import compensation to the audit and undo registry"]:::blocked
  click i331 "https://github.com/geodes-sms/relis_next/issues/331"
  i201 -->|blocks| i330
  i205 -->|blocks| i331
  i29 -->|blocks| i30
  i30 -. contains .-> i198
  i30 -. contains .-> i199
  i30 -. contains .-> i200
  i30 -. contains .-> i201
  i30 -. contains .-> i202
  i30 -. contains .-> i203
  i30 -. contains .-> i204
  i30 -. contains .-> i205
  i30 -. contains .-> i330
  i30 -. contains .-> i331
  i330 -->|blocks| i203
  classDef completed fill:#d1fae5,color:#111827,stroke:#047857
  classDef blocked fill:#fee2e2,color:#111827,stroke:#b91c1c
  classDef open fill:#e0f2fe,color:#111827,stroke:#0369a1
  classDef retired fill:#e5e7eb,color:#111827,stroke:#4b5563
```
