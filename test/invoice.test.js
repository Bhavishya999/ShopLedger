'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

const cases = [
  {
    name: 'FIXED BEHAVIOUR: #1001 invoice uses checkout HSN slabs for 5% and 12% items',
    id: 1001,
    coupon: '',
    items: [
      { id: 2, sku: 'GRN-002', name: 'Unpolished Toor Dal 1kg', hsn: '0713', price: 165, qty: 2 },
      { id: 6, sku: 'DRY-001', name: 'A2 Gir Cow Ghee 500ml', hsn: '0405', price: 450, qty: 1 }
    ],
    invoiceExpected: { subtotal: 780, discount: 0, tax: 70.5, cgst: 35.25, sgst: 35.25, total: 850.5, rates: [5, 12] },
    checkoutExpected: { subtotal: 780, discount: 0, tax: 70.5, total: 850.5, rates: [5, 12] }
  },
  {
    name: 'FIXED BEHAVIOUR: #1002 invoice applies SAVE10 to taxable value before GST',
    id: 1002,
    coupon: 'SAVE10',
    items: [
      { id: 1, sku: 'GRN-001', name: 'Indrayani Basmati Rice 5kg', hsn: '1006', price: 640, qty: 1 },
      { id: 4, sku: 'OIL-001', name: 'Cold-Pressed Sunflower Oil 1L', hsn: '1512', price: 190, qty: 2 }
    ],
    invoiceExpected: { subtotal: 1020, discount: 102, tax: 45.9, cgst: 22.95, sgst: 22.95, total: 963.9, rates: [5, 5] },
    checkoutExpected: { subtotal: 1020, discount: 102, tax: 45.9, total: 963.9, rates: [5, 5] }
  },
  {
    name: 'FIXED BEHAVIOUR: #1004 invoice respects the SAVE10 ₹150 cap before GST',
    id: 1004,
    coupon: 'SAVE10',
    items: [
      { id: 5, sku: 'OIL-002', name: 'Cold-Pressed Groundnut Oil 5L', hsn: '1508', price: 1120, qty: 2 }
    ],
    invoiceExpected: { subtotal: 2240, discount: 150, tax: 104.5, cgst: 52.25, sgst: 52.25, total: 2194.5, rates: [5] },
    checkoutExpected: { subtotal: 2240, discount: 150, tax: 104.5, total: 2194.5, rates: [5] }
  },
  {
    name: 'FIXED BEHAVIOUR: #1008 invoice and checkout agree for all-18% HSN items without a coupon',
    id: 1008,
    coupon: '',
    items: [
      { id: 8, sku: 'BEV-001', name: 'Assam CTC Masala Chai 250g', hsn: '0902', price: 140, qty: 1 },
      { id: 12, sku: 'BEV-003', name: 'Kokum Sherbet Concentrate 750ml', hsn: '2106', price: 180, qty: 2 }
    ],
    invoiceExpected: { subtotal: 500, discount: 0, tax: 90, cgst: 45, sgst: 45, total: 590, rates: [18, 18] },
    checkoutExpected: { subtotal: 500, discount: 0, tax: 90, total: 590, rates: [18, 18] }
  }
];

for (const scenario of cases) {
  test(scenario.name, () => {
    const order = { id: scenario.id, coupon: scenario.coupon, items: scenario.items };
    const actualInvoice = invoice.computeInvoiceFigures(order);
    const actualCheckout = pricing.computeTotals(scenario.items, scenario.coupon);

    assert.equal(actualInvoice.subtotal, scenario.invoiceExpected.subtotal);
    assert.equal(actualInvoice.discount, scenario.invoiceExpected.discount);
    assert.equal(actualInvoice.tax, scenario.invoiceExpected.tax);
    assert.equal(actualInvoice.cgst, scenario.invoiceExpected.cgst);
    assert.equal(actualInvoice.sgst, scenario.invoiceExpected.sgst);
    assert.equal(actualInvoice.total, scenario.invoiceExpected.total);
    assert.deepEqual(actualInvoice.rows.map((row) => row.gstPercent), scenario.invoiceExpected.rates);

    assert.equal(actualCheckout.subtotal, scenario.checkoutExpected.subtotal);
    assert.equal(actualCheckout.discount, scenario.checkoutExpected.discount);
    assert.equal(actualCheckout.tax, scenario.checkoutExpected.tax);
    assert.equal(actualCheckout.total, scenario.checkoutExpected.total);
    assert.deepEqual(actualCheckout.lines.map((line) => line.gstPercent), scenario.checkoutExpected.rates);
  });
}

test('Invoice figures match checkout figures for HSN slabs and capped coupon discounts', () => {
  for (const scenario of cases) {
    const actualInvoice = invoice.computeInvoiceFigures({
      id: scenario.id,
      coupon: scenario.coupon,
      items: scenario.items
    });
    const actualCheckout = pricing.computeTotals(scenario.items, scenario.coupon);

    assert.equal(actualInvoice.subtotal, actualCheckout.subtotal, `order #${scenario.id} subtotal`);
    assert.equal(actualInvoice.discount, actualCheckout.discount, `order #${scenario.id} discount`);
    assert.equal(actualInvoice.tax, actualCheckout.tax, `order #${scenario.id} GST`);
    assert.equal(actualInvoice.cgst, actualCheckout.cgst, `order #${scenario.id} CGST`);
    assert.equal(actualInvoice.sgst, actualCheckout.sgst, `order #${scenario.id} SGST`);
    assert.equal(actualInvoice.total, actualCheckout.total, `order #${scenario.id} total`);
    assert.deepEqual(
      actualInvoice.rows.map((row) => row.gstPercent),
      actualCheckout.lines.map((line) => line.gstPercent),
      `order #${scenario.id} HSN GST slabs`
    );
    assert.deepEqual(
      actualInvoice.rows.map((row) => row.lineTax),
      actualCheckout.lines.map((line) => line.tax),
      `order #${scenario.id} post-discount line GST`
    );
  }
});
