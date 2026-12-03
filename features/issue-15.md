<!-- relis-tracking:generated-docs:v1 -->
# Feature #15: Implement Google OpenID Connect Sign-In

Automatically maintained from native GitHub issues and pull requests. Do not edit generated files.

[Feature index](index.md) · [Overview](../README.md) · [Progress](../progress.md)

[Source issue](https://github.com/geodes-sms/relis_next/issues/15). Solid edges block work; dotted edges contain children. Ordered execution is a readiness gate, not an invented blocking edge.

```mermaid
flowchart TD
  i14["#14 Implement Self-Service Profile and Account Preferences"]:::blocked
  click i14 "https://github.com/geodes-sms/relis_next/issues/14"
  i15["#15 Implement Google OpenID Connect Sign-In"]:::blocked
  click i15 "https://github.com/geodes-sms/relis_next/issues/15"
  i104["#104 [14.01] Configure optional Google sign-in and approved redirect routes"]:::blocked
  click i104 "https://github.com/geodes-sms/relis_next/issues/104"
  i105["#105 [14.02] Persist protected single-use OIDC authorization transactions"]:::blocked
  click i105 "https://github.com/geodes-sms/relis_next/issues/105"
  i106["#106 [14.03] Validate callback transaction and Google identity-token claims"]:::blocked
  click i106 "https://github.com/geodes-sms/relis_next/issues/106"
  i107["#107 [14.04] Persist explicit Google identity links keyed by provider subject"]:::blocked
  click i107 "https://github.com/geodes-sms/relis_next/issues/107"
  i108["#108 [14.05] Issue shared ReLiS sessions without retaining provider tokens"]:::blocked
  click i108 "https://github.com/geodes-sms/relis_next/issues/108"
  i109["#109 [14.06] Implement safe account link/unlink and policy-bound self-registration"]:::blocked
  click i109 "https://github.com/geodes-sms/relis_next/issues/109"
  i14 -->|blocks| i15
  i15 -. contains .-> i104
  i15 -. contains .-> i105
  i15 -. contains .-> i106
  i15 -. contains .-> i107
  i15 -. contains .-> i108
  i15 -. contains .-> i109
  classDef completed fill:#d1fae5,color:#111827,stroke:#047857
  classDef blocked fill:#fee2e2,color:#111827,stroke:#b91c1c
  classDef open fill:#e0f2fe,color:#111827,stroke:#0369a1
  classDef retired fill:#e5e7eb,color:#111827,stroke:#4b5563
```
