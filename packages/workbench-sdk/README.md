# `@valence/workbench-sdk`

Zero-dependency **MCP Apps (SEP-1865)** client bridge & **Quiet Precision UI Kit** for Valence dual-mode workbench plugins.

## Key Properties

- **Zero external runtime dependencies**: Pure ES modules + standard browser APIs.
- **Hardened 3-Step Sandbox Handshake**: Enforces `nonce` + `generation` + strict origin verification before exchanging a dedicated `MessageChannel` port.
- **Standard SEP-1865 JSON-RPC 2.0**: Implements `ui/initialize`, `ui/notifications/tool-input`, `ui/notifications/tool-result`, `ui/notifications/size-change`, `tools/call`, `ui/message`, and `ui/open-link`.
- **XSS-Safe UI Kit**: Uses `createElement` + `createTextNode` exclusively—strips inline `on*` handlers, `innerHTML`, and inline `style` attributes by construction.

## Minimal Usage

```js
import { WorkbenchMcpApp, mount, createMetricStrip } from '@valence/workbench-sdk';

const app = new WorkbenchMcpApp({
  packageId: 'example.reconciliation',
  name: 'Reconciliation Starter',
  version: '1.0.0',
});

app.ontoolinput = async ({ arguments: args }) => {
  const res = await app.callServerTool({ name: 'reconcile_batch', arguments: args || {} });
  mount(document.getElementById('app'), createMetricStrip([
    { label: 'Matched', value: String(res.structuredContent?.matched ?? 0), tone: 'success' },
    { label: 'Discrepancies', value: String(res.structuredContent?.discrepancies ?? 0), tone: 'danger' },
  ]));
};

await app.connect();
app.autoResize(document.body);
```

## Run Tests

```bash
npm test
```
