<p align="center">
  <strong>VALENCE</strong><br/>
  <em>The Enterprise AI Operating Architecture — Chat Boxes Cannot Run a Company.</em>
</p>

<p align="center">
  <a href="https://valence.chat">Official Website</a> ·
  <a href="README.zh-CN.md">简体中文</a> ·
  <a href="docs/architecture.md">Architecture</a> ·
  <a href="docs/mcp-apps-protocol.md">MCP Apps Spec</a> ·
  <a href="docs/editions.md">Open-Core vs Enterprise</a>
</p>

<p align="center">
  <img alt="License: Apache-2.0" src="https://img.shields.io/badge/License-Apache--2.0-0ea5e9.svg" />
  <img alt="Protocol: MCP Apps SEP-1865" src="https://img.shields.io/badge/Protocol-MCP%20Apps%20(SEP--1865)-10b981.svg" />
  <img alt="Node >= 20" src="https://img.shields.io/badge/Node-%3E%3D20-334155.svg" />
  <img alt="Zero External Deps" src="https://img.shields.io/badge/SDK-Zero%20Deps-6366f1.svg" />
</p>

---

## Why Valence?

**Chat boxes cannot run a company.** Enterprises do not lack conversational copilots—they lack deterministic, auditable, sign-off-ready AI workspaces where:
- **LLMs handle intent understanding and orchestration**, while **deterministic engines** handle exact cent-level math, cross-table reconciliation, and policy traceability.
- **Gen 2 Dual-Mode MCP Apps** bridge inline chat summary cards (`State A`) directly into full-screen professional workbenches (`State B`) inside a hardened sandbox.
- **Physical Privacy Boundaries** keep sensitive names, tax IDs, and commercial secrets on-device before a single token leaves the workstation.

<p align="center">
  <img src="assets/desktop-collaboration.webp" alt="Valence Desktop Human-AI Collaboration" width="90%" />
</p>

---

## What Is Open-Sourced Here (Open-Core Boundary)

This repository is the **Valence Open-Core SDK, Protocol Specification & Runnable Dual-Mode Starter** (Apache-2.0). Commercial enterprise servers, proprietary workbenches, air-gap offline redaction engines, and offline licensing infrastructure remain closed-source in the Enterprise Edition.

| Layer | Open-Core (`renyumm/valence` · Apache-2.0) | Enterprise Edition (`valence.chat` · Commercial) |
| --- | :---: | :---: |
| **`@valence/workbench-sdk`** (SEP-1865 JSON-RPC 2.0 + `MessageChannel` handshake + XSS-safe Quiet Precision UI Kit) | ✅ Included | ✅ Included |
| **Runnable Dual-Mode MCP Apps Sandbox** (`examples/reconciliation-starter`) | ✅ Included | ✅ Included |
| **MCP Apps Dual-Mode Host/Guest Spec & Architecture Whitepaper** | ✅ Included | ✅ Included |
| **7 Production Official Workbenches** (Input VAT, Bank Reconciliation, Contract Review & Drafting, Contract Ledger, Air-Gap Internal Audit, Policy Traceability, Supplier Risk) | ❌ Commercial | ✅ Signed `.vwb` packages |
| **Windows Air-Gap Offline Redaction Engine** (0-byte PII/secret egress + OCR + auto-restore on export) | 📐 Architecture spec only | ✅ Included |
| **Enterprise Self-Hosted Server** (8C16G Docker stack, Pure-CPU STT, L3 4.7MB desktop hot-update, Ed25519 `.vlic` offline licensing, zero-code white-label OEM, RBAC/SCIM/Audit) | ❌ Commercial | ✅ Private deployment & Single-tenant cloud |

See the full breakdown in [docs/editions.md](docs/editions.md).

---

## 60-Second Quickstart (Zero Dependencies)

Run the standalone **Valence Dual-Mode MCP Apps Sandbox** locally with Node.js ≥ 20—no Docker, no database, no `npm install` required:

```bash
git clone https://github.com/renyumm/valence.git
cd valence

# 1. Run unit tests for @valence/workbench-sdk & deterministic reconciliation starter
npm test

# 2. Launch the interactive Dual-Mode MCP Apps Sandbox (http://127.0.0.1:4173)
npm start
```

Open `http://127.0.0.1:4173` in your browser to experience:
1. **Hardened 3-Step `MessageChannel` Handshake** (`nonce` + `generation` + strict origin verification) over a sandboxed iframe.
2. **State A — Inline Chat Card**: Live anomaly highlights rendered via `@valence/workbench-sdk` using `ui/notifications/tool-input`.
3. **State B — Full-Screen Deterministic Workbench**: One-click expansion with integer-cent reconciliation, filter pills, and zero-`innerHTML` XSS-safe tables.

---

## Visual Showcase (Enterprise Edition `v1.6.12`)

<table>
  <tr>
    <td width="50%">
      <img src="assets/workbench-gallery.webp" alt="Valence Lab & Official Workbench Marketplace" /><br/>
      <sub><strong>Valence Lab</strong> — 7 production workbenches + Enterprise IT self-developed MCP sandbox</sub>
    </td>
    <td width="50%">
      <img src="assets/offline-redaction.webp" alt="Windows Air-Gap Offline Redaction" /><br/>
      <sub><strong>Air-Gap Offline Redaction</strong> — 0-byte real-name egress, local auto-restore on export</sub>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="assets/workbench-vat.webp" alt="Deterministic Tax Reconciliation Workbench" /><br/>
      <sub><strong>Deterministic Reconciliation</strong> — Cent-exact cross-table verification & sign-off drafts</sub>
    </td>
    <td width="50%">
      <img src="assets/governance-whitelabel.webp" alt="Zero-Code White-Label Governance" /><br/>
      <sub><strong>Zero-Code White-Label & Governance</strong> — Instant enterprise branding & OEM readiness</sub>
    </td>
  </tr>
</table>

---

## The Valence Ecosystem (Three Independent Products)

Valence spans three enterprise domains—each independently adoptable without forcing a rip-and-replace of legacy ERP/OA systems:

1. **ION** ([`renyumm/sq-bi`](https://github.com/renyumm/sq-bi)) — Governed AI-Native BI & Business Ontology (versioned metrics + external market intelligence).
2. **VALENCE** ([`valence.chat`](https://valence.chat)) — Middle-Office Human-AI Collaboration & Deterministic MCP Workbenches (**this project**).
3. **REACTOR** ([`renyumm/horae`](https://github.com/renyumm/horae)) — Industrial Digital Twin & Constrained Pareto Optimization (HVAC, microgrid, scheduling).

---

## Repository Structure

```text
valence/
├── packages/
│   └── workbench-sdk/              # @valence/workbench-sdk (SEP-1865 client + Quiet Precision UI Kit)
├── examples/
│   └── reconciliation-starter/     # Runnable zero-dep dual-mode MCP Apps sandbox & deterministic demo
├── docs/
│   ├── architecture.md             # Three-domain architecture, 95%+ autonomy & air-gap boundary
│   ├── mcp-apps-protocol.md        # SEP-1865 dual-mode host/guest handshake & JSON-RPC spec
│   └── editions.md                 # Open-Core vs Enterprise Commercial Edition comparison
└── assets/                         # Sanitized product screenshots
```

---

## Enterprise 2-Week Live Pilot & Commercial Licensing

Want to benchmark Valence Enterprise (`v1.6.12`) against your real sanitized spreadsheets, bank statements, or contracts?
- **Website**: [https://valence.chat](https://valence.chat)
- **2-Week Live Pilot / OEM Inquiries**: `hello@valence.chat` (Zero lock-in; bring one sanitized dataset for a 20-minute live benchmark)

## License & Attribution

All source code and documentation in this public repository are licensed under the [Apache License 2.0](LICENSE). See [NOTICE](NOTICE) for copyright and upstream attribution.
