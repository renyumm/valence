import test from 'node:test';
import assert from 'node:assert/strict';
import { toCents, formatCents, reconcileBatches, SAMPLE_DATASET } from '../engine.mjs';

test('toCents avoids IEEE-754 floating-point drift on decimal strings', () => {
  assert.equal(toCents('0.10') + toCents('0.20'), 30);
  assert.equal(toCents('128,450.55'), 12845055);
  assert.equal(formatCents(-8000), '-80.00');
});

test('reconcileBatches detects exact matches, cent mismatches, and one-sided entries', () => {
  const { summary, records } = reconcileBatches(SAMPLE_DATASET.invoices, SAMPLE_DATASET.ledger);
  assert.equal(summary.total, 6);
  assert.equal(summary.matched, 3);
  assert.equal(summary.discrepancies, 3);

  const mismatch = records.find(r => r.docNo === 'INV-2026-1002');
  assert.equal(mismatch.status, 'amount_mismatch');
  assert.equal(mismatch.diffCents, 8000);

  const missingLedger = records.find(r => r.docNo === 'INV-2026-1004');
  assert.equal(missingLedger.status, 'missing_in_ledger');

  const missingInvoice = records.find(r => r.docNo === 'INV-2026-1006');
  assert.equal(missingInvoice.status, 'missing_invoice');
});
