import test from 'node:test';
import assert from 'node:assert/strict';
import {
  WorkbenchMcpApp,
  MCP_APPS_PROTOCOL_VERSION,
  applyHostStyleVariables,
  el,
  createBadge,
  createMetricStrip,
  createFilterPills,
  createDataTable,
  mount,
} from '../src/index.mjs';

function createMockDom() {
  class MockNode {
    constructor(nodeType, tagName = null) {
      this.nodeType = nodeType;
      this.tagName = tagName;
      this.childNodes = [];
      this.attributes = new Map();
      this.dataset = {};
      this.listeners = new Map();
      this.className = '';
      this.style = {
        props: new Map(),
        setProperty(k, v) { this.props.set(k, v); },
        getPropertyValue(k) { return this.props.get(k) || ''; },
      };
      this.ownerDocument = doc;
    }
    get firstChild() { return this.childNodes[0] || null; }
    appendChild(child) { this.childNodes.push(child); return child; }
    removeChild(child) {
      const idx = this.childNodes.indexOf(child);
      if (idx >= 0) this.childNodes.splice(idx, 1);
      return child;
    }
    setAttribute(k, v) { this.attributes.set(k, String(v)); }
    getAttribute(k) { return this.attributes.get(k) ?? null; }
    addEventListener(type, fn) {
      const list = this.listeners.get(type) || [];
      list.push(fn);
      this.listeners.set(type, list);
    }
    dispatchClick() {
      for (const fn of this.listeners.get('click') || []) fn({ target: this });
    }
    textContentAll() {
      if (this.nodeType === 3) return this.textValue;
      return this.childNodes.map(c => c.textContentAll()).join('');
    }
  }
  const doc = {
    referrer: 'https://app.valence.chat/v2/pods/123',
    documentElement: null,
    body: null,
    createElement(tag) { return new MockNode(1, tag.toUpperCase()); },
    createTextNode(text) {
      const n = new MockNode(3, null);
      n.textValue = String(text);
      return n;
    },
  };
  doc.documentElement = new MockNode(1, 'HTML');
  doc.body = new MockNode(1, 'BODY');
  return doc;
}

function createMockPortPair() {
  const port1 = { onmessage: null, closed: false, start() {}, close() { this.closed = true; } };
  const port2 = { onmessage: null, closed: false, start() {}, close() { this.closed = true; } };
  port1.postMessage = (data) => {
    queueMicrotask(() => { if (!port2.closed) port2.onmessage?.({ data }); });
  };
  port2.postMessage = (data) => {
    queueMicrotask(() => { if (!port1.closed) port1.onmessage?.({ data }); });
  };
  return { port1, port2 };
}

test('WorkbenchMcpApp completes hardened handshake, SEP-1865 initialize, tool-input, tools/call and host style sync', async () => {
  const doc = createMockDom();
  const listeners = new Map();
  const postedToParent = [];
  const parentWin = {
    postMessage(msg, targetOrigin) {
      postedToParent.push({ msg, targetOrigin });
    },
  };
  const mockWin = {
    parent: parentWin,
    location: { hash: '#nonce=abc123&generation=5-1000' },
    document: doc,
    URL,
    addEventListener(type, fn) {
      const list = listeners.get(type) || [];
      list.push(fn);
      listeners.set(type, list);
    },
    removeEventListener(type, fn) {
      listeners.set(type, (listeners.get(type) || []).filter(item => item !== fn));
    },
  };
  mockWin.window = mockWin;

  const app = new WorkbenchMcpApp({
    packageId: 'example.reconciliation',
    name: 'Reconciliation Starter',
    version: '1.0.0',
    root: mockWin,
  });

  const receivedInputs = [];
  app.ontoolinput = (params) => receivedInputs.push(params);

  const connectPromise = app.connect();
  assert.equal(postedToParent.length, 1);
  assert.equal(postedToParent[0].targetOrigin, 'https://app.valence.chat');
  assert.equal(postedToParent[0].msg.kind, 'valence:workbench-ready');
  assert.equal(postedToParent[0].msg.nonce, 'abc123');

  const { port1, port2 } = createMockPortPair();
  const hostSeen = [];
  port1.onmessage = ({ data }) => {
    hostSeen.push(data);
    if (data.kind === 'valence:host-ready') return;
    if (data.jsonrpc === '2.0' && data.method === 'ui/initialize') {
      port1.postMessage({
        jsonrpc: '2.0',
        id: data.id,
        result: {
          protocolVersion: MCP_APPS_PROTOCOL_VERSION,
          hostInfo: { name: 'Valence', version: '2.0.0' },
          hostCapabilities: { serverTools: {}, message: {} },
          hostContext: {
            theme: 'light',
            displayMode: 'inline',
            styles: { variables: { '--color-text-primary': '#0f172a' } },
          },
        },
      });
    } else if (data.jsonrpc === '2.0' && data.method === 'ui/notifications/initialized') {
      port1.postMessage({
        jsonrpc: '2.0',
        method: 'ui/notifications/tool-input',
        params: { arguments: { query: 'Acme Industrial' } },
      });
    } else if (data.jsonrpc === '2.0' && data.method === 'tools/call') {
      port1.postMessage({
        jsonrpc: '2.0',
        id: data.id,
        result: {
          content: [{ type: 'text', text: '{"ok":true}' }],
          structuredContent: { ok: true, echoed: data.params.arguments },
          isError: false,
        },
      });
    }
  };

  for (const fn of listeners.get('message') || []) {
    fn({
      source: parentWin,
      origin: 'https://app.valence.chat',
      data: { kind: 'valence:workbench-connect', protocolVersion: 2, packageId: 'example.reconciliation', generation: '5-1000' },
      ports: [port2],
    });
  }

  await connectPromise;
  assert.equal(app.connected, true);
  assert.equal(doc.documentElement.style.getPropertyValue('--color-text-primary'), '#0f172a');
  assert.deepEqual(app.getHostCapabilities(), { serverTools: {}, message: {} });

  await new Promise(resolve => setTimeout(resolve, 10));
  assert.deepEqual(receivedInputs, [{ arguments: { query: 'Acme Industrial' } }]);

  const toolRes = await app.callServerTool({ name: 'reconcile_batch', arguments: { limit: 5 } });
  assert.deepEqual(toolRes.structuredContent, { ok: true, echoed: { limit: 5 } });

  app.reportSize(320);
  await new Promise(resolve => setTimeout(resolve, 10));
  assert.ok(hostSeen.some(m => m.method === 'ui/notifications/size-change' && m.params.height === 320));

  app.close();
  assert.equal(app.connected, false);
});

test('UI Kit builders escape hostile payloads via text nodes and strip dangerous attributes', () => {
  const prevDoc = globalThis.document;
  const doc = createMockDom();
  globalThis.document = doc;
  try {
    const hostile = '<img src=x onerror=alert(1)>';
    const node = el('div', { className: 'safe', onclick: 'alert(1)', innerHTML: hostile, style: 'color:red', 'data-id': '42' }, hostile);
    assert.equal(node.getAttribute('onclick'), null);
    assert.equal(node.getAttribute('innerHTML'), null);
    assert.equal(node.getAttribute('style'), null);
    assert.equal(node.getAttribute('data-id'), '42');
    assert.equal(node.childNodes.length, 1);
    assert.equal(node.childNodes[0].nodeType, 3);
    assert.equal(node.textContentAll(), hostile);

    let selected = '';
    const pills = createFilterPills([
      { label: 'All', value: 'all', count: 3 },
      { label: 'Discrepancy', value: 'mismatch', count: 1 },
    ], 'all', (v) => { selected = v; });
    pills.childNodes[1].dispatchClick();
    assert.equal(selected, 'mismatch');

    const metrics = createMetricStrip([{ label: 'Monitored Entities', value: '6' }]);
    assert.equal(metrics.textContentAll(), 'Monitored Entities6');

    const table = createDataTable({
      columns: [{ key: 'name', label: 'Counterparty' }],
      rows: [{ name: 'Acme Industrial' }],
    });
    assert.ok(table.textContentAll().includes('Acme Industrial'));

    const badge = createBadge('Matched', 'success');
    assert.equal(badge.className, 'vwb-badge vwb-badge--success');

    const host = doc.createElement('div');
    mount(host, badge);
    assert.equal(host.childNodes.length, 1);

    applyHostStyleVariables({ '--color-text-primary': '#0f172a', badKey: '#fff' }, doc.documentElement);
    assert.equal(doc.documentElement.style.getPropertyValue('--color-text-primary'), '#0f172a');
    assert.equal(doc.documentElement.style.getPropertyValue('badKey'), '');
  } finally {
    globalThis.document = prevDoc;
  }
});
