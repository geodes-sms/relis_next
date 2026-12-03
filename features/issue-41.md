<!-- relis-tracking:generated-docs:v1 -->
# Feature #41: Implement CSV and BibTeX Reporting Exports

Automatically maintained from native GitHub issues and pull requests. Do not edit generated files.

[Feature index](index.md) · [Overview](../README.md) · [Progress](../progress.md)

[Source issue](https://github.com/geodes-sms/relis_next/issues/41). Solid edges block work; dotted edges contain children. Ordered execution is a readiness gate, not an invented blocking edge.

```mermaid
flowchart TD
  i40["#40 Implement Reporting Authors and Venues"]:::blocked
  click i40 "https://github.com/geodes-sms/relis_next/issues/40"
  i41["#41 Implement CSV and BibTeX Reporting Exports"]:::blocked
  click i41 "https://github.com/geodes-sms/relis_next/issues/41"
  i275["#275 [39.01] Define authorized direct export operations and safe request contracts"]:::blocked
  click i275 "https://github.com/geodes-sms/relis_next/issues/275"
  i276["#276 [39.02] Build seven export cards with current matching counts"]:::blocked
  click i276 "https://github.com/geodes-sms/relis_next/issues/276"
  i277["#277 [39.03] Resolve canonical server-side export scopes"]:::blocked
  click i277 "https://github.com/geodes-sms/relis_next/issues/277"
  i278["#278 [39.04] Serialize fixed CSV metadata and contextual exclusion/extraction fields"]:::blocked
  click i278 "https://github.com/geodes-sms/relis_next/issues/278"
  i279["#279 [39.05] Stream correctly encoded CSV and BibTeX without retention"]:::blocked
  click i279 "https://github.com/geodes-sms/relis_next/issues/279"
  i280["#280 [39.06] Audit export outcomes and enforce no-job architecture"]:::blocked
  click i280 "https://github.com/geodes-sms/relis_next/issues/280"
  i337["#337 Preserve excluding, editing and restoring papers during classification"]:::blocked
  click i337 "https://github.com/geodes-sms/relis_next/issues/337"
  i337 -->|blocks| i277
  i40 -->|blocks| i41
  i41 -. contains .-> i275
  i41 -. contains .-> i276
  i41 -. contains .-> i277
  i41 -. contains .-> i278
  i41 -. contains .-> i279
  i41 -. contains .-> i280
  classDef completed fill:#d1fae5,color:#111827,stroke:#047857
  classDef blocked fill:#fee2e2,color:#111827,stroke:#b91c1c
  classDef open fill:#e0f2fe,color:#111827,stroke:#0369a1
  classDef retired fill:#e5e7eb,color:#111827,stroke:#4b5563
```
