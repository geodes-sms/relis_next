<!-- relis-tracking:generated-docs:v1 -->
# Feature #27: Implement Authors and Affiliations Directory

Automatically maintained from native GitHub issues and pull requests. Do not edit generated files.

[Feature index](index.md) · [Overview](../README.md) · [Progress](../progress.md)

[Source issue](https://github.com/geodes-sms/relis_next/issues/27). Solid edges block work; dotted edges contain children. Ordered execution is a readiness gate, not an invented blocking edge.

```mermaid
flowchart TD
  i26["#26 Implement audit and undo UI"]:::blocked
  click i26 "https://github.com/geodes-sms/relis_next/issues/26"
  i27["#27 Implement Authors and Affiliations Directory"]:::blocked
  click i27 "https://github.com/geodes-sms/relis_next/issues/27"
  i180["#180 [25.01] Reuse project-local Author, Affiliation and ordered PaperAuthor models"]:::blocked
  click i180 "https://github.com/geodes-sms/relis_next/issues/180"
  i181["#181 [25.02] Implement All and First-author queries with derived active-paper counts"]:::blocked
  click i181 "https://github.com/geodes-sms/relis_next/issues/181"
  i182["#182 [25.03] Build Authors tab with All/First segmented filter"]:::blocked
  click i182 "https://github.com/geodes-sms/relis_next/issues/182"
  i183["#183 [25.04] Build Affiliations directory with validated institute metadata"]:::blocked
  click i183 "https://github.com/geodes-sms/relis_next/issues/183"
  i184["#184 [25.05] Implement authorized inline reference editing and audited mutations"]:::blocked
  click i184 "https://github.com/geodes-sms/relis_next/issues/184"
  i185["#185 [25.06] Protect linked authors and affiliations from deletion"]:::blocked
  click i185 "https://github.com/geodes-sms/relis_next/issues/185"
  i26 -->|blocks| i27
  i27 -. contains .-> i180
  i27 -. contains .-> i181
  i27 -. contains .-> i182
  i27 -. contains .-> i183
  i27 -. contains .-> i184
  i27 -. contains .-> i185
  classDef completed fill:#d1fae5,color:#111827,stroke:#047857
  classDef blocked fill:#fee2e2,color:#111827,stroke:#b91c1c
  classDef open fill:#e0f2fe,color:#111827,stroke:#0369a1
  classDef retired fill:#e5e7eb,color:#111827,stroke:#4b5563
```
