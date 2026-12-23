import {
  WorkbenchMcpApp,
  mount,
  el,
  createBadge,
  createMetricStrip,
  createFilterPills,
  createDataTable,
} from '/sdk/index.mjs';

const app = new WorkbenchMcpApp({
  packageId: 'example.reconciliation',
  name: 'Reconciliation Starter',
  version: '1.6.12',
});

let state = {
  mode: 'inline',
  filter: 'all',
  data: null,
};

function fmtCents(cents) {
  if (cents === null || cents === undefined) return '—';
  const sign = cents < 0 ? '-' : '';
  const abs = Math.abs(cents);
  return `${sign}$${Math.floor(abs / 100).toLocaleString('en-US')}.${String(abs % 100).padStart(2, '0')}`;
}

function statusBadge(status) {
  if (status === 'matched') return createBadge('Matched', 'success');
  if (status === 'amount_mismatch') return createBadge('Cent Mismatch', 'danger');
  if (status === 'missing_in_ledger') return createBadge('Unbooked', 'warning');
  return createBadge('Missing Invoice', 'info');
}

function render() {
  const root = document.getElementById('app');
  if (!state.data) {
    mount(root, el('div', { className: 'vwb-alert vwb-alert--info' }, 'Connecting to Valence Host...'));
    return;
  }

  const { batchName, summary, records } = state.data;
  const filtered = state.filter === 'all'
    ? records
    : state.filter === 'discrepancy'
      ? records.filter(r => r.status !== 'matched')
      : records.filter(r => r.status === 'matched');

  const isFullscreen = state.mode === 'fullscreen';
  const toggleBtn = el('button', {
    type: 'button',
    className: 'vwb-btn vwb-btn--primary',
    on: { click: () => app.openWorkbench({ batchName }) },
  }, isFullscreen ? 'Return to Inline Card' : 'Open Full-Screen Workbench');

  const header = el(
    'div',
    { className: 'vwb-row' },
    el('div', { className: 'vwb-list-item__head' },
      el('strong', { className: 'vwb-list-item__title' }, batchName),
      createBadge(isFullscreen ? 'State B · Full-Screen Workbench' : 'State A · Inline Card', 'info'),
    ),
    toggleBtn,
  );

  const metrics = createMetricStrip([
    { label: 'Total Records', value: String(summary.total) },
    { label: 'Exact Match', value: String(summary.matched), tone: 'success' },
    { label: 'Discrepancies', value: String(summary.discrepancies), tone: 'danger' },
    { label: 'Net Variance', value: fmtCents(summary.netVarianceCents), tone: summary.netVarianceCents === 0 ? 'success' : 'warning' },
  ]);

  const pills = createFilterPills([
    { label: 'All', value: 'all', count: records.length },
    { label: 'Discrepancies', value: 'discrepancy', count: summary.discrepancies },
    { label: 'Matched', value: 'matched', count: summary.matched },
  ], state.filter, (next) => {
    state.filter = next;
    render();
  });

  const rowsToShow = isFullscreen ? filtered : filtered.slice(0, 3);
  const table = createDataTable({
    columns: [
      { key: 'docNo', label: 'Doc No.' },
      { key: 'counterparty', label: 'Counterparty' },
      { key: 'invoiceCents', label: 'Invoice', numeric: true, render: r => fmtCents(r.invoiceCents) },
      { key: 'ledgerCents', label: 'Ledger', numeric: true, render: r => fmtCents(r.ledgerCents) },
      { key: 'diffCents', label: 'Variance', numeric: true, render: r => fmtCents(r.diffCents) },
      { key: 'status', label: 'Status', render: r => statusBadge(r.status) },
    ],
    rows: rowsToShow,
  });

  const footer = el(
    'div',
    { className: 'vwb-footer' },
    el('span', null, 'Engine: integer-cent deterministic verification (zero LLM math)'),
    el('span', null, `Showing ${rowsToShow.length} of ${filtered.length} records`),
  );

  mount(root, header, metrics, isFullscreen ? pills : null, table, footer);
}

app.onhostcontextchanged = (ctx) => {
  if (ctx?.displayMode) {
    state.mode = ctx.displayMode;
    render();
  }
};

app.ontoolinput = async ({ arguments: args }) => {
  const res = await app.callServerTool({ name: 'reconcile_batch', arguments: args || {} });
  state.data = res?.structuredContent || null;
  render();
};

render();
await app.connect();
state.mode = app.getHostContext()?.displayMode || 'inline';
app.autoResize(document.body);
