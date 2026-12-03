<!-- relis-tracking:generated-docs:v1 -->
# Feature #12: Implement Registration and Email Verification

Automatically maintained from native GitHub issues and pull requests. Do not edit generated files.

[Feature index](index.md) · [Overview](../README.md) · [Progress](../progress.md)

[Source issue](https://github.com/geodes-sms/relis_next/issues/12). Solid edges block work; dotted edges contain children. Ordered execution is a readiness gate, not an invented blocking edge.

```mermaid
flowchart TD
  i11["#11 Implement Secure Login, Logout, and Session Management"]:::blocked
  click i11 "https://github.com/geodes-sms/relis_next/issues/11"
  i12["#12 Implement Registration and Email Verification"]:::blocked
  click i12 "https://github.com/geodes-sms/relis_next/issues/12"
  i79["#79 [08.02] Create the initial Control plane and first administrator atomically"]:::blocked
  click i79 "https://github.com/geodes-sms/relis_next/issues/79"
  i89["#89 [10.01] Enforce public, disabled and administrator-managed registration modes"]:::blocked
  click i89 "https://github.com/geodes-sms/relis_next/issues/89"
  i90["#90 [10.02] Implement abuse-protected registration and verification commands"]:::blocked
  click i90 "https://github.com/geodes-sms/relis_next/issues/90"
  i91["#91 [10.03] Implement digest-only verification tokens and atomic consumption"]:::blocked
  click i91 "https://github.com/geodes-sms/relis_next/issues/91"
  i92["#92 [10.04] Send English verification mail and enforce verified eligibility"]:::blocked
  click i92 "https://github.com/geodes-sms/relis_next/issues/92"
  i93["#93 [10.05] Build registration and verification-pending flows with policy-based challenge"]:::blocked
  click i93 "https://github.com/geodes-sms/relis_next/issues/93"
  i325["#325 Provide shared transactional account mail for registration, recovery and invitations"]:::blocked
  click i325 "https://github.com/geodes-sms/relis_next/issues/325"
  i11 -->|blocks| i12
  i12 -. contains .-> i325
  i12 -. contains .-> i89
  i12 -. contains .-> i90
  i12 -. contains .-> i91
  i12 -. contains .-> i92
  i12 -. contains .-> i93
  i325 -->|blocks| i92
  i79 -->|blocks| i89
  classDef completed fill:#d1fae5,color:#111827,stroke:#047857
  classDef blocked fill:#fee2e2,color:#111827,stroke:#b91c1c
  classDef open fill:#e0f2fe,color:#111827,stroke:#0369a1
  classDef retired fill:#e5e7eb,color:#111827,stroke:#4b5563
```
