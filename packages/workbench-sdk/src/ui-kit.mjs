/**
 * Safe, zero-dependency Quiet Precision DOM builders for Valence MCP App plugins.
 * Uses textContent & DOM nodes exclusively (zero innerHTML string concatenation).
 */

const FORBIDDEN_ATTR_RE = /^on/i;

export function clearNode(node) {
  while (node && node.firstChild) node.removeChild(node.firstChild);
}

export function mount(target, ...children) {
  if (!target) return target;
  clearNode(target);
  appendChildren(target, children);
  return target;
}

function appendChildren(parent, children) {
  const doc = parent.ownerDocument || globalThis.document;
  for (const child of children) {
    if (child === null || child === undefined || child === false) continue;
    if (Array.isArray(child)) {
      appendChildren(parent, child);
    } else if (typeof child === 'string' || typeof child === 'number') {
      parent.appendChild(doc.createTextNode(String(child)));
    } else if (typeof child === 'object' && 'nodeType' in child) {
      parent.appendChild(child);
    }
  }
}

export function el(tag, props = null, ...children) {
  const doc = globalThis.document;
  const node = doc.createElement(tag);
  if (props && typeof props === 'object') {
    for (const [key, value] of Object.entries(props)) {
      if (value === undefined || value === null || value === false) continue;
      if (key === 'className') {
        node.className = String(value);
      } else if (key === 'dataset' && typeof value === 'object') {
        for (const [dk, dv] of Object.entries(value)) {
          if (dv !== undefined && dv !== null) node.dataset[dk] = String(dv);
        }
      } else if (key === 'on' && typeof value === 'object') {
        for (const [eventName, handler] of Object.entries(value)) {
          if (typeof handler === 'function') node.addEventListener(eventName, handler);
        }
      } else if (key === 'disabled' || key === 'checked' || key === 'selected' || key === 'hidden') {
        node[key] = Boolean(value);
      } else if (!FORBIDDEN_ATTR_RE.test(key) && key !== 'innerHTML' && key !== 'outerHTML' && key !== 'style') {
        node.setAttribute(key, value === true ? '' : String(value));
      }
    }
  }
  appendChildren(node, children);
  return node;
}

export function createBadge(label, tone = 'neutral') {
  const validTone = ['neutral', 'info', 'success', 'warning', 'danger'].includes(tone) ? tone : 'neutral';
  return el('span', { className: `vwb-badge vwb-badge--${validTone}` }, label);
}

export function createMetricStrip(items = []) {
  return el(
    'div',
    { className: 'vwb-metrics' },
    items.map(item => el(
      'div',
      { className: `vwb-metric${item.tone ? ` vwb-metric--${item.tone}` : ''}` },
      el('span', { className: 'vwb-metric__label' }, item.label || ''),
      el('span', { className: 'vwb-metric__value' }, item.value ?? '0'),
    )),
  );
}

export function createFilterPills(items = [], activeValue = '', onSelect = () => {}) {
  return el(
    'div',
    { className: 'vwb-pills', role: 'group' },
    items.map(item => {
      const active = item.value === activeValue;
      return el(
        'button',
        {
          type: 'button',
          className: `vwb-pill${active ? ' is-active' : ''}`,
          'aria-pressed': active ? 'true' : 'false',
          on: { click: () => onSelect(item.value) },
        },
        item.label,
        item.count !== undefined ? el('span', { className: 'vwb-pill__count' }, String(item.count)) : null,
      );
    }),
  );
}

export function createEmptyState(title, detail = '') {
  return el(
    'div',
    { className: 'vwb-empty', role: 'status' },
    el('p', { className: 'vwb-empty__title' }, title),
    detail ? el('p', { className: 'vwb-empty__detail' }, detail) : null,
  );
}

export function createAlert(message, tone = 'info') {
  const validTone = ['info', 'warning', 'danger', 'success'].includes(tone) ? tone : 'info';
  return el('div', { className: `vwb-alert vwb-alert--${validTone}`, role: validTone === 'danger' ? 'alert' : 'status' }, message);
}

export function createDataTable({ columns = [], rows = [], emptyText = '暂无数据' } = {}) {
  if (!rows.length) return createEmptyState(emptyText);
  return el(
    'div',
    { className: 'vwb-table-wrap' },
    el(
      'table',
      { className: 'vwb-table' },
      el(
        'thead',
        null,
        el(
          'tr',
          null,
          columns.map(col => el('th', { className: col.numeric ? 'is-num' : '' }, col.label || '')),
        ),
      ),
      el(
        'tbody',
        null,
        rows.map(row => el(
          'tr',
          null,
          columns.map(col => {
            const rendered = typeof col.render === 'function' ? col.render(row) : (row[col.key] ?? '—');
            return el('td', { className: col.numeric ? 'is-num' : '' }, rendered);
          }),
        )),
      ),
    ),
  );
}
