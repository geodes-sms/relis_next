<!-- relis-tracking:generated-docs:v1 -->
# Feature #25: Implement Project Paper List

Automatically maintained from native GitHub issues and pull requests. Do not edit generated files.

[Feature index](index.md) · [Overview](../README.md) · [Progress](../progress.md)

[Source issue](https://github.com/geodes-sms/relis_next/issues/25). Solid edges block work; dotted edges contain children. Ordered execution is a readiness gate, not an invented blocking edge.

```mermaid
flowchart TD
  i24["#24 Implement system settings and custom labels"]:::blocked
  click i24 "https://github.com/geodes-sms/relis_next/issues/24"
  i25["#25 Implement Project Paper List"]:::blocked
  click i25 "https://github.com/geodes-sms/relis_next/issues/25"
  i168["#168 [24.01] Implement authorized paginated paper search"]:::blocked
  click i168 "https://github.com/geodes-sms/relis_next/issues/168"
  i169["#169 [24.02] Implement decision filters with Pending default"]:::blocked
  click i169 "https://github.com/geodes-sms/relis_next/issues/169"
  i170["#170 [24.03] Define minimal paper list DTO and permitted actions"]:::blocked
  click i170 "https://github.com/geodes-sms/relis_next/issues/170"
  i171["#171 [24.04] Build the searchable paginated Paper table"]:::blocked
  click i171 "https://github.com/geodes-sms/relis_next/issues/171"
  i172["#172 [24.05] Implement read-only paper details with ordered reference metadata"]:::blocked
  click i172 "https://github.com/geodes-sms/relis_next/issues/172"
  i173["#173 [24.06] Integrate authorized individual paper actions into the library"]:::blocked
  click i173 "https://github.com/geodes-sms/relis_next/issues/173"
  i328["#328 Create and edit individual project papers with ordered authorship"]:::blocked
  click i328 "https://github.com/geodes-sms/relis_next/issues/328"
  i329["#329 Remove project papers safely and resolve legacy bulk-clear behavior"]:::blocked
  click i329 "https://github.com/geodes-sms/relis_next/issues/329"
  i172 -->|blocks| i328
  i24 -->|blocks| i25
  i25 -. contains .-> i168
  i25 -. contains .-> i169
  i25 -. contains .-> i170
  i25 -. contains .-> i171
  i25 -. contains .-> i172
  i25 -. contains .-> i173
  i25 -. contains .-> i328
  i25 -. contains .-> i329
  i328 -->|blocks| i329
  i329 -->|blocks| i173
  classDef completed fill:#d1fae5,color:#111827,stroke:#047857
  classDef blocked fill:#fee2e2,color:#111827,stroke:#b91c1c
  classDef open fill:#e0f2fe,color:#111827,stroke:#0369a1
  classDef retired fill:#e5e7eb,color:#111827,stroke:#4b5563
```
