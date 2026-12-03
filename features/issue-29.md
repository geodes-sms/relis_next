<!-- relis-tracking:generated-docs:v1 -->
# Feature #29: Implement Secure Import Storage and Project Job Progress

Automatically maintained from native GitHub issues and pull requests. Do not edit generated files.

[Feature index](index.md) · [Overview](../README.md) · [Progress](../progress.md)

[Source issue](https://github.com/geodes-sms/relis_next/issues/29). Solid edges block work; dotted edges contain children. Ordered execution is a readiness gate, not an invented blocking edge.

```mermaid
flowchart TD
  i28["#28 Implement Venue Directory"]:::blocked
  click i28 "https://github.com/geodes-sms/relis_next/issues/28"
  i29["#29 Implement Secure Import Storage and Project Job Progress"]:::blocked
  click i29 "https://github.com/geodes-sms/relis_next/issues/29"
  i173["#173 [24.06] Integrate authorized individual paper actions into the library"]:::blocked
  click i173 "https://github.com/geodes-sms/relis_next/issues/173"
  i191["#191 [27.01] Build import start, history and project-scoped batch details"]:::blocked
  click i191 "https://github.com/geodes-sms/relis_next/issues/191"
  i192["#192 [27.02] Validate files and create idempotent intake batch/job records"]:::blocked
  click i192 "https://github.com/geodes-sms/relis_next/issues/192"
  i193["#193 [27.03] Store original files privately and perform technical validation in workers"]:::blocked
  click i193 "https://github.com/geodes-sms/relis_next/issues/193"
  i194["#194 [27.04] Implement intake-only lifecycle and Queued handoff semantics"]:::blocked
  click i194 "https://github.com/geodes-sms/relis_next/issues/194"
  i195["#195 [27.05] Expose safe progress and retry eligibility using the same batch"]:::blocked
  click i195 "https://github.com/geodes-sms/relis_next/issues/195"
  i196["#196 [27.06] Implement pre-parser cancellation and immediate original deletion"]:::blocked
  click i196 "https://github.com/geodes-sms/relis_next/issues/196"
  i197["#197 [27.07] Configure storage TTL safety net and expiry-aware recovery"]:::blocked
  click i197 "https://github.com/geodes-sms/relis_next/issues/197"
  i173 -->|blocks| i191
  i28 -->|blocks| i29
  i29 -. contains .-> i191
  i29 -. contains .-> i192
  i29 -. contains .-> i193
  i29 -. contains .-> i194
  i29 -. contains .-> i195
  i29 -. contains .-> i196
  i29 -. contains .-> i197
  classDef completed fill:#d1fae5,color:#111827,stroke:#047857
  classDef blocked fill:#fee2e2,color:#111827,stroke:#b91c1c
  classDef open fill:#e0f2fe,color:#111827,stroke:#0369a1
  classDef retired fill:#e5e7eb,color:#111827,stroke:#4b5563
```
