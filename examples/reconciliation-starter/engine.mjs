/**
 * Deterministic integer-cent invoice vs. ledger reconciliation engine.
 * Demonstrates the Valence principle: LLMs handle intent & orchestration,
 * while deterministic code guarantees exact cent-level math (zero float drift).
 */

export function toCents(amount) {
  if (typeof amount === 'number' && Number.isFinite(amount)) {
    return Math.round(amount * 100);
  }
  const cleaned = String(amount ?? '').replace(/[,\s¥$]/g, '').trim();
  if (!/^-?\d+(\.\d{1,2})?$/.test(cleaned)) {
    throw new Error(`Invalid monetary amount: ${amount}`);
  }
  const negative = cleaned.startsWith('-');
  const [whole, frac = ''] = (negative ? cleaned.slice(1) : cleaned).split('.');
  const cents = Number(whole) * 100 + Number(frac.padEnd(2, '0'));
  return negative ? -cents : cents;
}

export function formatCents(cents) {
  const sign = cents < 0 ? '-' : '';
  const abs = Math.abs(cents);
  const whole = Math.floor(abs / 100).toLocaleString('en-US');
  const frac = String(abs % 100).padStart(2, '0');
  return `${sign}${whole}.${frac}`;
}

export function reconcileBatches(invoices = [], ledgerRows = []) {
  const ledgerByKey = new Map();
  for (const row of ledgerRows) {
    const key = String(row.docNo || '').trim().toUpperCase();
    if (!key) continue;
    ledgerByKey.set(key, row);
  }

  const seenKeys = new Set();
  const records = [];

  for (const inv of invoices) {
    const key = String(inv.docNo || '').trim().toUpperCase();
    seenKeys.add(key);
    const invCents = toCents(inv.amount);
    const ledger = ledgerByKey.get(key);

    if (!ledger) {
      records.push({
        docNo: key,
        counterparty: inv.counterparty,
        invoiceCents: invCents,
        ledgerCents: null,
        diffCents: invCents,
        status: 'missing_in_ledger',
        note: 'Invoice present but not booked in ledger',
      });
      continue;
    }

    const ledgerCents = toCents(ledger.amount);
    const diffCents = invCents - ledgerCents;
    records.push({
      docNo: key,
      counterparty: inv.counterparty,
      invoiceCents: invCents,
      ledgerCents,
      diffCents,
      status: diffCents === 0 ? 'matched' : 'amount_mismatch',
      note: diffCents === 0
        ? 'Exact cent match'
        : `Variance of ${formatCents(diffCents)} between invoice and ledger`,
    });
  }

  for (const [key, ledger] of ledgerByKey.entries()) {
    if (seenKeys.has(key)) continue;
    const ledgerCents = toCents(ledger.amount);
    records.push({
      docNo: key,
      counterparty: ledger.counterparty,
      invoiceCents: null,
      ledgerCents,
      diffCents: -ledgerCents,
      status: 'missing_invoice',
      note: 'Booked in ledger without matching invoice',
    });
  }

  const summary = {
    total: records.length,
    matched: records.filter(r => r.status === 'matched').length,
    discrepancies: records.filter(r => r.status !== 'matched').length,
    netVarianceCents: records.reduce((acc, r) => acc + r.diffCents, 0),
  };

  return { summary, records };
}

export const SAMPLE_DATASET = {
  batchName: 'Q4-AP-Sample-Batch',
  invoices: [
    { docNo: 'INV-2026-1001', counterparty: 'Northstar Precision Ltd.', amount: '128450.00' },
    { docNo: 'INV-2026-1002', counterparty: 'Pacific Logistics Co.', amount: '42680.55' },
    { docNo: 'INV-2026-1003', counterparty: 'Apex Industrial Materials', amount: '96200.00' },
    { docNo: 'INV-2026-1004', counterparty: 'Meridian Packaging Group', amount: '18540.20' },
    { docNo: 'INV-2026-1005', counterparty: 'Vertex Automation Inc.', amount: '63900.00' },
  ],
  ledger: [
    { docNo: 'INV-2026-1001', counterparty: 'Northstar Precision Ltd.', amount: '128450.00' },
    { docNo: 'INV-2026-1002', counterparty: 'Pacific Logistics Co.', amount: '42600.55' },
    { docNo: 'INV-2026-1003', counterparty: 'Apex Industrial Materials', amount: '96200.00' },
    { docNo: 'INV-2026-1005', counterparty: 'Vertex Automation Inc.', amount: '63900.00' },
    { docNo: 'INV-2026-1006', counterparty: 'Solstice Energy Supply', amount: '15200.00' },
  ],
};
