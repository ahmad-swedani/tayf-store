import test from 'node:test';
import assert from 'node:assert/strict';

import { addLine, setQty, removeLine, count, toOrderItems, readCart } from './cart.ts';

const line = (over = {}) => ({
    productId: 'p1',
    slug: 'musk',
    name: { ar: 'مسك' },
    price: 20,
    image: '/x.webp',
    quantity: 1,
    maxOrderable: 5,
    ...over,
});

test('adding the same product merges and caps at what can be ordered', () => {
    let lines = addLine([], line(), 2);
    lines = addLine(lines, line(), 2);
    assert.equal(lines.length, 1);
    assert.equal(lines[0].quantity, 4);
    lines = addLine(lines, line(), 5);
    assert.equal(lines[0].quantity, 5);
    assert.equal(addLine([], line({ maxOrderable: undefined }), 80)[0].quantity, 50);
});

test('setQty, removeLine and count', () => {
    let lines = addLine(addLine([], line(), 2), line({ productId: 'p2', slug: 'oud' }), 1);
    assert.equal(count(lines), 3);
    lines = setQty(lines, 'p1', 4);
    assert.equal(lines.find((l) => l.productId === 'p1').quantity, 4);
    lines = setQty(lines, 'p1', 0);
    assert.equal(lines.length, 1);
    assert.deepEqual(removeLine(lines, 'p2'), []);
});

test('toOrderItems is what POST /orders and /cart/quote take', () => {
    assert.deepEqual(toOrderItems([line({ quantity: 2 })]), [{ productId: 'p1', quantity: 2 }]);
});

test('readCart survives anything localStorage might hold', () => {
    assert.deepEqual(readCart('garbage'), []);
    assert.deepEqual(readCart(null), []);
    assert.deepEqual(readCart('{"a":1}'), []);
    assert.deepEqual(readCart(JSON.stringify([line(), { productId: 7 }, line({ productId: 'p3', quantity: -2 })])), [line()]);
});
