<!-- relis-tracking:generated-docs:v1 -->
# Feature #24: Implement system settings and custom labels

Automatically maintained from native GitHub issues and pull requests. Do not edit generated files.

[Feature index](index.md) · [Overview](../README.md) · [Progress](../progress.md)

[Source issue](https://github.com/geodes-sms/relis_next/issues/24). Solid edges block work; dotted edges contain children. Ordered execution is a readiness gate, not an invented blocking edge.

```mermaid
flowchart TD
  i23["#23 Implement Direct Project Settings Management"]:::blocked
  click i23 "https://github.com/geodes-sms/relis_next/issues/23"
  i24["#24 Implement system settings and custom labels"]:::blocked
  click i24 "https://github.com/geodes-sms/relis_next/issues/24"
  i162["#162 [23.01] Define a typed safe settings registry and rollback semantics"]:::blocked
  click i162 "https://github.com/geodes-sms/relis_next/issues/162"
  i163["#163 [23.02] Implement authorized global settings and effective project resolution"]:::blocked
  click i163 "https://github.com/geodes-sms/relis_next/issues/163"
  i164["#164 [23.03] Separate global setting revisions from Project configuration ownership"]:::blocked
  click i164 "https://github.com/geodes-sms/relis_next/issues/164"
  i165["#165 [23.04] Preserve stable English project labels needed by legacy workflows"]:::blocked
  click i165 "https://github.com/geodes-sms/relis_next/issues/165"
  i166["#166 [23.05] Preserve safe English Help content and authorized updates"]:::blocked
  click i166 "https://github.com/geodes-sms/relis_next/issues/166"
  i167["#167 [23.06] Build role-scoped settings, custom labels and Help administration"]:::blocked
  click i167 "https://github.com/geodes-sms/relis_next/issues/167"
  i23 -->|blocks| i24
  i24 -. contains .-> i162
  i24 -. contains .-> i163
  i24 -. contains .-> i164
  i24 -. contains .-> i165
  i24 -. contains .-> i166
  i24 -. contains .-> i167
  classDef completed fill:#d1fae5,color:#111827,stroke:#047857
  classDef blocked fill:#fee2e2,color:#111827,stroke:#b91c1c
  classDef open fill:#e0f2fe,color:#111827,stroke:#0369a1
  classDef retired fill:#e5e7eb,color:#111827,stroke:#4b5563
```
