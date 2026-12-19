import test from 'node:test';
import assert from 'node:assert/strict';

import { meterLevel, cartLineOf, slideAt } from './card.ts';

test('meterLevel: a strength fills its share of the four bars', () => {
    assert.equal(meterLevel('soft'), 1);
    assert.equal(meterLevel('moderate'), 2);
    assert.equal(meterLevel('strong'), 3);
    assert.equal(meterLevel('very-strong'), 4);
});

test('meterLevel: an unknown or missing strength draws no meter', () => {
    assert.equal(meterLevel(null), 0);
    assert.equal(meterLevel(undefined), 0);
    assert.equal(meterLevel('huge'), 0);
});

const item = (over = {}) => ({
    _id: 'op1',
    currentPrice: 20,
    maxOrderable: 4,
    inStock: true,
    product: { _id: 'p1', slug: 'khamrah', name: { ar: 'خمرة', en: 'Khamrah' }, images: [] },
    ...over,
});

test('cartLineOf: the card adds the same line the product page does', () => {
    assert.deepEqual(cartLineOf(item(), {}), {
        productId: 'op1',
        slug: 'khamrah',
        name: { ar: 'خمرة', en: 'Khamrah' },
        price: 20,
        image: '/placeholder-product.svg',
        maxOrderable: 4,
    });
});

test('cartLineOf: the shop display name wins, and an item with no slug is linked by id', () => {
    const line = cartLineOf(item({ displayName: { ar: 'خمرة ١٠٠ مل', en: 'Khamrah 100ml' }, product: { _id: 'p1', name: { ar: 'خمرة' } } }), {});
    assert.equal(line.slug, 'op1');
    assert.deepEqual(line.name, { ar: 'خمرة ١٠٠ مل', en: 'Khamrah 100ml' });
});

test('cartLineOf: a picture kept in the repo is used when the store has none', () => {
    assert.equal(cartLineOf(item(), { khamrah: '/products/khamrah.webp' }).image, '/products/khamrah.webp');
});

test('cartLineOf: the house goes with the line, for the side cart to show above the name', () => {
    const line = cartLineOf(item({ product: { _id: 'p1', slug: 'khamrah', name: { ar: 'خمرة' }, company: { _id: 'c1', name: { ar: 'لطافة', en: 'Lattafa' } } } }), {});
    assert.deepEqual(line.brand, { ar: 'لطافة', en: 'Lattafa' });
});

// --- which picture a swiped card shows ---

test('slideAt: the picture nearest the scroll position, left to right', () => {
    assert.equal(slideAt(0, 200, 3), 0);
    assert.equal(slideAt(200, 200, 3), 1);
    assert.equal(slideAt(290, 200, 3), 1);
    assert.equal(slideAt(310, 200, 3), 2);
});

test('slideAt: right to left, where the browser counts the scroll below zero', () => {
    assert.equal(slideAt(-200, 200, 3), 1);
    assert.equal(slideAt(-400, 200, 3), 2);
});

test('slideAt: never past the ends, and nothing to show on a card not laid out yet', () => {
    assert.equal(slideAt(900, 200, 3), 2);
    assert.equal(slideAt(-5, 200, 3), 0);
    assert.equal(slideAt(120, 0, 3), 0);
    assert.equal(slideAt(0, 200, 0), 0);
});
