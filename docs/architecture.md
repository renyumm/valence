# Valence System Architecture

## 1. Core Thesis: Why Gen 2 Dual-Mode MCP Apps?

Traditional conversational AI assistants (Gen 1) trap enterprise workflows inside free-form chat bubbles. Probabilistic arithmetic drifts, citations are hallucinated, and business users cannot sign off on plain-text answers.

Valence introduces a **Gen 2 Dual-Mode Architecture**:
- **LLMs handle intent understanding, cross-file triage, and orchestration** — never raw financial arithmetic or silent policy decisions.
- **Deterministic engines execute verifiable rules** (integer-cent reconciliation, structured schema extraction, citation-pinned clause comparison).
- **Dual-Mode UI (`State A ⇄ State B`)** embeds structured interactive summary cards directly inside the conversation (`State A`) and expands into a full-screen professional workbench (`State B`) on demand—all isolated inside a hardened `MessageChannel` sandbox.

## 2. Three-Domain Enterprise AI Operating Architecture

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                    L3 · Human-on-the-Loop Governance                    │
│        ~85% Autonomous · ~12% Policy Guardrails · <3% Exception         │
├───────────────────────┬─────────────────────────┬───────────────────────┤
│   ION (Decisions)     │   VALENCE (Operations)  │   REACTOR (Control)   │
│   Business Ontology   │   Collaborative Pods    │   Industrial Digital  │
│   Versioned Metrics   │   7+ MCP Workbenches    │   Twin & Constrained  │
│   Market Intelligence │   Air-Gap Redaction     │   Pareto Optimization │
├───────────────────────┴─────────────────────────┴───────────────────────┤
│         L1 · Catalyst Orchestration & Controlled MCP Broker             │
├─────────────────────────────────────────────────────────────────────────┤
│         L0 · Existing ERP / Finance / OA / MES / PLC (Read-Only)        │
└─────────────────────────────────────────────────────────────────────────┘
```

Each product (`ION`, `VALENCE`, `REACTOR`) is independently deployable without forcing a rip-and-replace of legacy systems.

## 3. 95%+ Autonomous Closed-Loop Philosophy

Rather than bombarding users with approval dialogs on every trivial step:
- **~85% Deterministic Closed Loop**: Scheduled checks, exact reconciliation, ledger extraction, and variance attribution execute automatically once deterministic checks pass.
- **~12% Guardrailed Execution**: Actions within pre-approved budgets, whitelists, and safety envelopes execute under controlled proxies, network-isolated sandboxes, and watchdog rollbacks.
- **<3% High-Value Human Sign-Off**: Only material discrepancies, contractual risk redlines, or physical process boundary alerts escalate to managers as structured decision cards with exact source citations.

## 4. Air-Gap Offline Redaction Architectural Boundary (Enterprise Edition)

To eliminate Shadow AI data leaks at the physical workstation boundary:
1. **Local Air-Gap Inspection**: Before uploading sensitive spreadsheets, contracts, or scanned PDFs, the desktop client identifies company names, personal names, tax IDs, and confidential codes strictly offline on the employee's machine.
2. **Tokenized Cloud Processing**: Only harmless reversible tokens leave the device; cloud workbenches and LLMs operate exclusively on anonymized tokens.
3. **Local Auto-Restore on Export**: When exporting sign-off Word/Excel drafts, the local vault transparently restores real entities on-device.

> *Note*: This document describes the architectural boundary. The production Windows air-gap redaction engine, OCR pipeline, and encrypted cross-device sync vault are closed-source modules in the Enterprise Edition.
