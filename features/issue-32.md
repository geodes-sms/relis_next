<!-- relis-tracking:generated-docs:v1 -->
# Feature #32: Implement Screening Assignment and Reviewer Decision Flow

Automatically maintained from native GitHub issues and pull requests. Do not edit generated files.

[Feature index](index.md) · [Overview](../README.md) · [Progress](../progress.md)

[Source issue](https://github.com/geodes-sms/relis_next/issues/32). Solid edges block work; dotted edges contain children. Ordered execution is a readiness gate, not an invented blocking edge.

```mermaid
flowchart TD
  i31["#31 Implement BibTeX and EndNote Import Parsers"]:::blocked
  click i31 "https://github.com/geodes-sms/relis_next/issues/31"
  i32["#32 Implement Screening Assignment and Reviewer Decision Flow"]:::blocked
  click i32 "https://github.com/geodes-sms/relis_next/issues/32"
  i213["#213 [30.01] Resolve effective phase configuration and Open/Closed lifecycle"]:::blocked
  click i213 "https://github.com/geodes-sms/relis_next/issues/213"
  i214["#214 [30.02] Build screening workspace navigation and searchable query tables"]:::blocked
  click i214 "https://github.com/geodes-sms/relis_next/issues/214"
  i215["#215 [30.03] Implement derived phase Paper lists and details links"]:::blocked
  click i215 "https://github.com/geodes-sms/relis_next/issues/215"
  i216["#216 [30.04] Preview and create scoped bulk screening assignments"]:::blocked
  click i216 "https://github.com/geodes-sms/relis_next/issues/216"
  i217["#217 [30.05] Apply approved phase eligibility and future-only reviewer-count changes"]:::blocked
  click i217 "https://github.com/geodes-sms/relis_next/issues/217"
  i218["#218 [30.06] Build own next-paper screening with criteria and safe highlighting"]:::blocked
  click i218 "https://github.com/geodes-sms/relis_next/issues/218"
  i219["#219 [30.07] Persist own decisions, recalculate outcomes and preserve cancellation history"]:::blocked
  click i219 "https://github.com/geodes-sms/relis_next/issues/219"
  i333["#333 Preserve screening restart after an inclusion-mode change"]:::blocked
  click i333 "https://github.com/geodes-sms/relis_next/issues/333"
  i219 -->|blocks| i333
  i31 -->|blocks| i32
  i32 -. contains .-> i213
  i32 -. contains .-> i214
  i32 -. contains .-> i215
  i32 -. contains .-> i216
  i32 -. contains .-> i217
  i32 -. contains .-> i218
  i32 -. contains .-> i219
  i32 -. contains .-> i333
  classDef completed fill:#d1fae5,color:#111827,stroke:#047857
  classDef blocked fill:#fee2e2,color:#111827,stroke:#b91c1c
  classDef open fill:#e0f2fe,color:#111827,stroke:#0369a1
  classDef retired fill:#e5e7eb,color:#111827,stroke:#4b5563
```
