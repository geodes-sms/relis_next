<!-- relis-tracking:generated-docs:v1 -->
# Feature #31: Implement BibTeX and EndNote Import Parsers

Automatically maintained from native GitHub issues and pull requests. Do not edit generated files.

[Feature index](index.md) · [Overview](../README.md) · [Progress](../progress.md)

[Source issue](https://github.com/geodes-sms/relis_next/issues/31). Solid edges block work; dotted edges contain children. Ordered execution is a readiness gate, not an invented blocking edge.

```mermaid
flowchart TD
  i30["#30 Provide one CSV Import page organised into progressive sections"]:::blocked
  click i30 "https://github.com/geodes-sms/relis_next/issues/30"
  i31["#31 Implement BibTeX and EndNote Import Parsers"]:::blocked
  click i31 "https://github.com/geodes-sms/relis_next/issues/31"
  i206["#206 [29.01] Confirm private BiBler contract and approved legacy parity fixtures"]:::blocked
  click i206 "https://github.com/geodes-sms/relis_next/issues/206"
  i207["#207 [29.02] Call BiBler from durable workers with bounded resource use"]:::blocked
  click i207 "https://github.com/geodes-sms/relis_next/issues/207"
  i208["#208 [29.03] Validate normalized reference contract and bibliographic fidelity"]:::blocked
  click i208 "https://github.com/geodes-sms/relis_next/issues/208"
  i209["#209 [29.04] Persist ordered candidates on the existing batch before Paper creation"]:::blocked
  click i209 "https://github.com/geodes-sms/relis_next/issues/209"
  i210["#210 [29.05] Build normalized preview and optional provenance selection"]:::blocked
  click i210 "https://github.com/geodes-sms/relis_next/issues/210"
  i211["#211 [29.06] Integrate approved asynchronous commit and original-file cleanup"]:::blocked
  click i211 "https://github.com/geodes-sms/relis_next/issues/211"
  i212["#212 [29.07] Prevent retention and disclosure of raw parser material"]:::blocked
  click i212 "https://github.com/geodes-sms/relis_next/issues/212"
  i330["#330 Preserve shared bibliographic duplicate detection and import decisions"]:::blocked
  click i330 "https://github.com/geodes-sms/relis_next/issues/330"
  i331["#331 Wire committed import compensation to the audit and undo registry"]:::blocked
  click i331 "https://github.com/geodes-sms/relis_next/issues/331"
  i332["#332 Preserve single-paper BibTeX entry using the shared parser and duplicate rules"]:::blocked
  click i332 "https://github.com/geodes-sms/relis_next/issues/332"
  i212 -->|blocks| i332
  i30 -->|blocks| i31
  i30 -. contains .-> i330
  i30 -. contains .-> i331
  i31 -. contains .-> i206
  i31 -. contains .-> i207
  i31 -. contains .-> i208
  i31 -. contains .-> i209
  i31 -. contains .-> i210
  i31 -. contains .-> i211
  i31 -. contains .-> i212
  i31 -. contains .-> i332
  i330 -->|blocks| i211
  i331 -->|blocks| i211
  classDef completed fill:#d1fae5,color:#111827,stroke:#047857
  classDef blocked fill:#fee2e2,color:#111827,stroke:#b91c1c
  classDef open fill:#e0f2fe,color:#111827,stroke:#0369a1
  classDef retired fill:#e5e7eb,color:#111827,stroke:#4b5563
```
