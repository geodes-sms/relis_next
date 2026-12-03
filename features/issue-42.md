<!-- relis-tracking:generated-docs:v1 -->
# Feature #42: Implement Python and R Statistical Analysis Exports

Automatically maintained from native GitHub issues and pull requests. Do not edit generated files.

[Feature index](index.md) · [Overview](../README.md) · [Progress](../progress.md)

[Source issue](https://github.com/geodes-sms/relis_next/issues/42). Solid edges block work; dotted edges contain children. Ordered execution is a readiness gate, not an invented blocking edge.

```mermaid
flowchart TD
  i41["#41 Implement CSV and BibTeX Reporting Exports"]:::blocked
  click i41 "https://github.com/geodes-sms/relis_next/issues/41"
  i42["#42 Implement Python and R Statistical Analysis Exports"]:::blocked
  click i42 "https://github.com/geodes-sms/relis_next/issues/42"
  i281["#281 [40.01] Authorize statistical exports and validate active category selections"]:::blocked
  click i281 "https://github.com/geodes-sms/relis_next/issues/281"
  i282["#282 [40.02] Build Nominal, Continuous and Text configuration controls"]:::blocked
  click i282 "https://github.com/geodes-sms/relis_next/issues/282"
  i283["#283 [40.03] Build stable reportable dataset and flatten generic values"]:::blocked
  click i283 "https://github.com/geodes-sms/relis_next/issues/283"
  i284["#284 [40.04] Generate required Python and R archive layouts from approved templates"]:::blocked
  click i284 "https://github.com/geodes-sms/relis_next/issues/284"
  i285["#285 [40.05] Generate applicable descriptive, evolution and comparative analyses"]:::blocked
  click i285 "https://github.com/geodes-sms/relis_next/issues/285"
  i286["#286 [40.06] Stream ZIP responses and persist lightweight export audit"]:::blocked
  click i286 "https://github.com/geodes-sms/relis_next/issues/286"
  i287["#287 [40.07] Treat labels and values as data and verify no server code execution"]:::blocked
  click i287 "https://github.com/geodes-sms/relis_next/issues/287"
  i41 -->|blocks| i42
  i42 -. contains .-> i281
  i42 -. contains .-> i282
  i42 -. contains .-> i283
  i42 -. contains .-> i284
  i42 -. contains .-> i285
  i42 -. contains .-> i286
  i42 -. contains .-> i287
  classDef completed fill:#d1fae5,color:#111827,stroke:#047857
  classDef blocked fill:#fee2e2,color:#111827,stroke:#b91c1c
  classDef open fill:#e0f2fe,color:#111827,stroke:#0369a1
  classDef retired fill:#e5e7eb,color:#111827,stroke:#4b5563
```
