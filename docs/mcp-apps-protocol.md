# Valence MCP Apps (SEP-1865) Dual-Mode Protocol Specification

This document specifies the security handshake and JSON-RPC 2.0 contract implemented by [`@valence/workbench-sdk`](../packages/workbench-sdk/README.md).

## 1. Sandbox Isolation Model

Every workbench plugin widget runs inside a restricted iframe:
- `sandbox="allow-scripts"` (no direct host DOM, cookies, or `localStorage` sharing across origin boundaries).
- Zero `innerHTML` policy enforced via `@valence/workbench-sdk` DOM builders (`el`, `mount`, `createDataTable`).
- In Enterprise Edition, official packages and enterprise self-developed packages are verified via independent dual-track **Ed25519** signature verification before loading.

## 2. Three-Step `MessageChannel` Handshake

To prevent rogue frames or stale reload messages from hijacking a host channel:

1. **Fragment Bootstrap**: The host mounts the widget iframe with `#nonce=<random>&generation=<monotonic-id>`.
2. **Guest Ready**: The guest extracts `nonce`, `generation`, and strict parent `origin` via `resolveHostOrigin()`, then sends:
   ```json
   {
     "kind": "valence:workbench-ready",
     "protocolVersion": 2,
     "packageId": "example.reconciliation",
     "nonce": "<nonce>",
     "generation": "<generation>"
   }
   ```
3. **Host Port Transfer & Ack**: After verifying `event.source`, `event.origin`, `packageId`, `nonce`, and `generation`, the host creates a `MessageChannel`, transfers `port2` via `valence:workbench-connect`, and awaits `valence:host-ready` over the transferred port. All subsequent traffic flows exclusively over the dedicated `MessagePort`.

## 3. SEP-1865 JSON-RPC 2.0 Methods

| Direction | Method | Purpose |
| --- | --- | --- |
| Guest → Host | `ui/initialize` | Exchanges `protocolVersion` (`2026-01-26`), `appInfo`, `hostCapabilities`, and initial `hostContext` (`theme`, `displayMode`, CSS variables) |
| Guest → Host | `ui/notifications/initialized` | Signals guest readiness to receive `tool-input` / `tool-result` notifications |
| Host → Guest | `ui/notifications/tool-input` | Delivers structured tool invocation parameters |
| Host → Guest | `ui/notifications/tool-result` | Delivers deterministic server tool execution output |
| Host → Guest | `ui/notifications/host-context-changed` | Switches `displayMode` (`inline` ↔ `fullscreen`) or updates CSS theme tokens |
| Guest → Host | `tools/call` | Invokes a host-authorized deterministic backend tool (`{ name, arguments }`) |
| Guest → Host | `ui/notifications/size-change` | Reports dynamic inline card height (`{ height }`) |
| Guest → Host | `ui/message` | Sends a follow-up structured user prompt to the parent conversation |
| Guest → Host | `valence/open-workbench` | Requests seamless promotion from State A (inline card) to State B (full-screen workbench) |

## 4. Quiet Precision CSS Token Contract

Hosts inject CSS custom properties (`--color-background-primary`, `--color-text-primary`, `--color-border-primary`, `--color-background-danger`, etc.) through `hostContext.styles.variables`. `@valence/workbench-sdk/ui-kit.css` maps those tokens automatically to `.vwb-*` primitives so widgets blend cleanly in both light and dark host themes.
