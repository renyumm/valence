# Open-Core vs. Enterprise Edition

Valence follows an **Open-Core** model: protocol standards, the plugin SDK, and runnable starter examples are open-sourced under **Apache-2.0**, while enterprise commercial workbenches, air-gap privacy engines, and self-hosted governance infrastructure are licensed commercially.

| Capability Area | Open-Core (`renyumm/valence` · Apache-2.0) | Enterprise Edition (`valence.chat`) |
| --- | :---: | :---: |
| **MCP Apps SDK (`@valence/workbench-sdk`)** | ✅ Full source & tests | ✅ Included |
| **Dual-Mode Sandbox Starter (`examples/reconciliation-starter`)** | ✅ Full source & tests | ✅ Included |
| **SEP-1865 Host/Guest Protocol Spec** | ✅ Open specification | ✅ Production hardened host |
| **Collaborative Workspace (Pods, Experts, Tasks, Approvals, Files, Memory)** | ❌ Not included | ✅ Full multi-tenant server |
| **7 Production Official Workbenches** (Input VAT, Bank Reconciliation, Contract Review & Drafting, Contract Ledger, Air-Gap Internal Audit, Policy Traceability, Supplier Risk) | ❌ Commercial closed-source | ✅ Signed `.vwb` packages |
| **Windows Air-Gap Offline Redaction Engine** (0-byte PII egress, OCR, auto-restore, encrypted sync) | 📐 Architecture spec only | ✅ Included |
| **Pure-CPU Built-in Speech-to-Text & WeChat Bidirectional Channel** | ❌ Not included | ✅ Included (zero GPU required) |
| **Windows Desktop Client + 4.7 MB L3 Signed Delta Hot-Update** | ❌ Not included | ✅ Included |
| **Zero-Code Full Brand White-Label & OEM Kit** | ❌ Not included | ✅ Included |
| **Offline `.vlic` Ed25519 Licensing, Monotonic Clock Guard & Export Watermark** | ❌ Not included | ✅ Included |
| **Enterprise RBAC, SCIM, OIDC, SIEM Audit & Lightweight 7×24 Monitoring** | ❌ Not included | ✅ Included |

## Try Enterprise Edition (2-Week Live Pilot)

Bring one sanitized business spreadsheet or contract sample for a 20-minute live benchmark and 2-week pilot—adopt only what passes your accuracy and security gates, zero lock-in:

- **Website**: [https://valence.chat](https://valence.chat)
- **Email**: `hello@valence.chat`
