import test from 'node:test';
import assert from 'node:assert/strict';

import { tierText, bundleToLines } from './bundles.ts';

const product = (id, inStock = true, price = 20) => ({
    _id: id,
    currentPrice: price,
    inStock,
    maxOrderable: inStock ? 5 : 0,
    product: { _id: `p${id}`, slug: `s-${id}`, name: { ar: `عطر ${id}` } },
});
const bundle = (products, tiers = [{ count: 2, price: 37, freeDelivery: false }, { count: 3, price: 52, freeDelivery: true }]) => ({
    _id: 'b1',
    name: { ar: 'باقة' },
    description: { ar: '' },
    image: '',
    tiers,
    products,
});

test('tierText reads a tier the way a shopper would, in both languages', () => {
    assert.equal(tierText({ count: 2, price: 37, freeDelivery: false }, 'ar'), 'أي ٢ بـ ٣٧٫٠٠ د.أ');
    assert.equal(tierText({ count: 3, price: 52, freeDelivery: true }, 'ar'), 'أي ٣ بـ ٥٢٫٠٠ د.أ + توصيل مجاني');
    assert.equal(tierText({ count: 3, price: 52, freeDelivery: true }, 'en'), 'Any 3 for JOD 52.00 + free delivery');
});

test('adding a bundle takes one of each in-stock product, up to the largest tier', () => {
    const r = bundleToLines(bundle([product('a'), product('b'), product('c'), product('d')]));
    assert.deepEqual(r.lines.map((l) => l.productId), ['a', 'b', 'c']);
    assert.equal(r.lines[0].quantity, 1);
    assert.equal(r.skipped, 0);
    assert.equal(r.canAdd, true);
});

test('sold-out products are skipped and counted; fewer than two cannot be added', () => {
    const r = bundleToLines(bundle([product('a'), product('b', false), product('c')]));
    assert.deepEqual(r.lines.map((l) => l.productId), ['a', 'c']);
    assert.equal(r.skipped, 1);
    const one = bundleToLines(bundle([product('a'), product('b', false)]));
    assert.equal(one.canAdd, false);
});
