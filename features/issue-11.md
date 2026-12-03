<!-- relis-tracking:generated-docs:v1 -->
# Feature #11: Implement Secure Login, Logout, and Session Management

Automatically maintained from native GitHub issues and pull requests. Do not edit generated files.

[Feature index](index.md) · [Overview](../README.md) · [Progress](../progress.md)

[Source issue](https://github.com/geodes-sms/relis_next/issues/11). Solid edges block work; dotted edges contain children. Ordered execution is a readiness gate, not an invented blocking edge.

```mermaid
flowchart TD
  i10["#10 Seed installation and demo data"]:::blocked
  click i10 "https://github.com/geodes-sms/relis_next/issues/10"
  i11["#11 Implement Secure Login, Logout, and Session Management"]:::blocked
  click i11 "https://github.com/geodes-sms/relis_next/issues/11"
  i83["#83 [09.01] Implement versioned asynchronous scrypt credential handling"]:::blocked
  click i83 "https://github.com/geodes-sms/relis_next/issues/83"
  i84["#84 [09.02] Implement login, current identity, logout and approved renewal"]:::blocked
  click i84 "https://github.com/geodes-sms/relis_next/issues/84"
  i85["#85 [09.03] Issue secure JWT cookies and enforce protected-request validation"]:::blocked
  click i85 "https://github.com/geodes-sms/relis_next/issues/85"
  i86["#86 [09.04] Keep JWT claims minimal and resolve permissions from current data"]:::blocked
  click i86 "https://github.com/geodes-sms/relis_next/issues/86"
  i87["#87 [09.05] Protect signing keys, login attempts and unsafe cookie requests"]:::blocked
  click i87 "https://github.com/geodes-sms/relis_next/issues/87"
  i88["#88 [09.06] Build English login/logout and safe expiry redirects"]:::blocked
  click i88 "https://github.com/geodes-sms/relis_next/issues/88"
  i10 -->|blocks| i11
  i10 -. contains .-> i83
  i11 -. contains .-> i84
  i11 -. contains .-> i85
  i11 -. contains .-> i86
  i11 -. contains .-> i87
  i11 -. contains .-> i88
  i83 -->|blocks| i84
  classDef completed fill:#d1fae5,color:#111827,stroke:#047857
  classDef blocked fill:#fee2e2,color:#111827,stroke:#b91c1c
  classDef open fill:#e0f2fe,color:#111827,stroke:#0369a1
  classDef retired fill:#e5e7eb,color:#111827,stroke:#4b5563
```
