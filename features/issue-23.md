<!-- relis-tracking:generated-docs:v1 -->
# Feature #23: Implement Direct Project Settings Management

Automatically maintained from native GitHub issues and pull requests. Do not edit generated files.

[Feature index](index.md) · [Overview](../README.md) · [Progress](../progress.md)

[Source issue](https://github.com/geodes-sms/relis_next/issues/23). Solid edges block work; dotted edges contain children. Ordered execution is a readiness gate, not an invented blocking edge.

```mermaid
flowchart TD
  i22["#22 Implement Project Workspace Navigation and Home Dashboard"]:::blocked
  click i22 "https://github.com/geodes-sms/relis_next/issues/22"
  i23["#23 Implement Direct Project Settings Management"]:::blocked
  click i23 "https://github.com/geodes-sms/relis_next/issues/23"
  i153["#153 [21.01] Reuse wizard validation and build the five current-settings tabs"]:::blocked
  click i153 "https://github.com/geodes-sms/relis_next/issues/153"
  i154["#154 [21.02] Enforce Owner and Application Administrator Settings permissions"]:::blocked
  click i154 "https://github.com/geodes-sms/relis_next/issues/154"
  i155["#155 [21.03] Implement inline editing, cancellation and confirmed deletion"]:::blocked
  click i155 "https://github.com/geodes-sms/relis_next/issues/155"
  i156["#156 [21.04] Manage General questions, sources, strategies and portable export"]:::blocked
  click i156 "https://github.com/geodes-sms/relis_next/issues/156"
  i157["#157 [21.05] Manage screening rules, criteria and transactional phase configuration"]:::blocked
  click i157 "https://github.com/geodes-sms/relis_next/issues/157"
  i158["#158 [21.06] Allow confirmed rule changes after work starts without rewriting history"]:::blocked
  click i158 "https://github.com/geodes-sms/relis_next/issues/158"
  i159["#159 [21.07] Manage QA, extraction and charts with used-data integrity guards"]:::blocked
  click i159 "https://github.com/geodes-sms/relis_next/issues/159"
  i160["#160 [21.08] Enforce backend-managed Settings audit metadata and restricted columns"]:::blocked
  click i160 "https://github.com/geodes-sms/relis_next/issues/160"
  i161["#161 [21.09] Audit direct mutations and return safe field/integrity outcomes"]:::blocked
  click i161 "https://github.com/geodes-sms/relis_next/issues/161"
  i22 -->|blocks| i23
  i23 -. contains .-> i153
  i23 -. contains .-> i154
  i23 -. contains .-> i155
  i23 -. contains .-> i156
  i23 -. contains .-> i157
  i23 -. contains .-> i158
  i23 -. contains .-> i159
  i23 -. contains .-> i160
  i23 -. contains .-> i161
  classDef completed fill:#d1fae5,color:#111827,stroke:#047857
  classDef blocked fill:#fee2e2,color:#111827,stroke:#b91c1c
  classDef open fill:#e0f2fe,color:#111827,stroke:#0369a1
  classDef retired fill:#e5e7eb,color:#111827,stroke:#4b5563
```
