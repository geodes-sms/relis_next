<!-- relis-tracking:generated-docs:v1 -->
# Feature #37: Implement Classification Assignment and Classification Workspace

Automatically maintained from native GitHub issues and pull requests. Do not edit generated files.

[Feature index](index.md) · [Overview](../README.md) · [Progress](../progress.md)

[Source issue](https://github.com/geodes-sms/relis_next/issues/37). Solid edges block work; dotted edges contain children. Ordered execution is a readiness gate, not an invented blocking edge.

```mermaid
flowchart TD
  i36["#36 Implement QA Results, Low-quality Exclusion, and Progress"]:::blocked
  click i36 "https://github.com/geodes-sms/relis_next/issues/36"
  i37["#37 Implement Classification Assignment and Classification Workspace"]:::blocked
  click i37 "https://github.com/geodes-sms/relis_next/issues/37"
  i249["#249 [35.01] Resolve Classification module, schema, permissions and eligibility"]:::blocked
  click i249 "https://github.com/geodes-sms/relis_next/issues/249"
  i250["#250 [35.02] Build Classification Paper and assignment lists"]:::blocked
  click i250 "https://github.com/geodes-sms/relis_next/issues/250"
  i251["#251 [35.03] Preview and distribute idempotent Classification assignments"]:::blocked
  click i251 "https://github.com/geodes-sms/relis_next/issues/251"
  i252["#252 [35.04] Manage project DynamicList reference categories safely"]:::blocked
  click i252 "https://github.com/geodes-sms/relis_next/issues/252"
  i253["#253 [35.05] Provide own next-paper Classification context and authorized CRUD"]:::blocked
  click i253 "https://github.com/geodes-sms/relis_next/issues/253"
  i254["#254 [35.06] Render and validate all category types including first-save subcategories"]:::blocked
  click i254 "https://github.com/geodes-sms/relis_next/issues/254"
  i255["#255 [35.07] Persist Classification values in fixed generic schema"]:::blocked
  click i255 "https://github.com/geodes-sms/relis_next/issues/255"
  i256["#256 [35.08] Reassign while preserving existing Classification and pending new work"]:::blocked
  click i256 "https://github.com/geodes-sms/relis_next/issues/256"
  i336["#336 Preserve classification validation assignments and outcomes"]:::blocked
  click i336 "https://github.com/geodes-sms/relis_next/issues/336"
  i337["#337 Preserve excluding, editing and restoring papers during classification"]:::blocked
  click i337 "https://github.com/geodes-sms/relis_next/issues/337"
  i256 -->|blocks| i336
  i256 -->|blocks| i337
  i36 -->|blocks| i37
  i37 -. contains .-> i249
  i37 -. contains .-> i250
  i37 -. contains .-> i251
  i37 -. contains .-> i252
  i37 -. contains .-> i253
  i37 -. contains .-> i254
  i37 -. contains .-> i255
  i37 -. contains .-> i256
  i37 -. contains .-> i336
  i37 -. contains .-> i337
  classDef completed fill:#d1fae5,color:#111827,stroke:#047857
  classDef blocked fill:#fee2e2,color:#111827,stroke:#b91c1c
  classDef open fill:#e0f2fe,color:#111827,stroke:#0369a1
  classDef retired fill:#e5e7eb,color:#111827,stroke:#4b5563
```
