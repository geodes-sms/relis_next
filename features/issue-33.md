<!-- relis-tracking:generated-docs:v1 -->
# Feature #33: Implement Screening Conflict Resolution and Validation Workspaces

Automatically maintained from native GitHub issues and pull requests. Do not edit generated files.

[Feature index](index.md) · [Overview](../README.md) · [Progress](../progress.md)

[Source issue](https://github.com/geodes-sms/relis_next/issues/33). Solid edges block work; dotted edges contain children. Ordered execution is a readiness gate, not an invented blocking edge.

```mermaid
flowchart TD
  i32["#32 Implement Screening Assignment and Reviewer Decision Flow"]:::blocked
  click i32 "https://github.com/geodes-sms/relis_next/issues/32"
  i33["#33 Implement Screening Conflict Resolution and Validation Workspaces"]:::blocked
  click i33 "https://github.com/geodes-sms/relis_next/issues/33"
  i220["#220 [31.01] Resolve authoritative conflict and validation configuration"]:::blocked
  click i220 "https://github.com/geodes-sms/relis_next/issues/220"
  i221["#221 [31.02] Expose conflicting-paper results and permission-checked decision editing"]:::blocked
  click i221 "https://github.com/geodes-sms/relis_next/issues/221"
  i222["#222 [31.03] Add manual Normal, Veto or Info reviewers to conflicting papers"]:::blocked
  click i222 "https://github.com/geodes-sms/relis_next/issues/222"
  i223["#223 [31.04] Implement explicit decision and criteria conflict truth tables"]:::blocked
  click i223 "https://github.com/geodes-sms/relis_next/issues/223"
  i224["#224 [31.05] Build optional Validation navigation and role-aware workspace"]:::blocked
  click i224 "https://github.com/geodes-sms/relis_next/issues/224"
  i225["#225 [31.06] Preview uniform excluded-paper validation sampling with independent validators"]:::blocked
  click i225 "https://github.com/geodes-sms/relis_next/issues/225"
  i226["#226 [31.07] Commit the exact validated preview or return a refreshed preview"]:::blocked
  click i226 "https://github.com/geodes-sms/relis_next/issues/226"
  i227["#227 [31.08] Reuse Screen for own validation and audited confirmed cancellation"]:::blocked
  click i227 "https://github.com/geodes-sms/relis_next/issues/227"
  i228["#228 [31.09] Persist validation run snapshots and complete outcome history"]:::blocked
  click i228 "https://github.com/geodes-sms/relis_next/issues/228"
  i32 -->|blocks| i33
  i33 -. contains .-> i220
  i33 -. contains .-> i221
  i33 -. contains .-> i222
  i33 -. contains .-> i223
  i33 -. contains .-> i224
  i33 -. contains .-> i225
  i33 -. contains .-> i226
  i33 -. contains .-> i227
  i33 -. contains .-> i228
  classDef completed fill:#d1fae5,color:#111827,stroke:#047857
  classDef blocked fill:#fee2e2,color:#111827,stroke:#b91c1c
  classDef open fill:#e0f2fe,color:#111827,stroke:#0369a1
  classDef retired fill:#e5e7eb,color:#111827,stroke:#4b5563
```
