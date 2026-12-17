import test from 'node:test';
import assert from 'node:assert/strict';

import { jsonLdScript } from './jsonLd.ts';
import { pricedLines, unavailableId, cleanError } from './cartView.ts';
import { orderKeyFor } from './orderKey.ts';
import { clientIpFrom } from './clientIp.ts';

// Fixes from the stage-4a final review (POS-be plan 2026-12-17-tayf-store-site-core).

test('JSON-LD cannot close its script tag, whatever the product says', () => {
    const out = jsonLdScript({ name: 'x</script><img src=x onerror=alert(1)>', d: '<!--' });
    assert.ok(!out.includes('</script'));
    assert.ok(!out.includes('<'));
    assert.deepEqual(JSON.parse(out), { name: 'x</script><img src=x onerror=alert(1)>', d: '<!--' });
});

test('cart lines show the server’s unit price and line total once the quote is in', () => {
    const lines = [
        { productId: 'a', price: 20, quantity: 2 },
        { productId: 'b', price: 10, quantity: 1 },
    ];
    const quote = { lines: [{ productId: 'a', unitPrice: 25, lineTotal: 50, quantity: 2 }] };
    assert.deepEqual(pricedLines(lines, quote).map((l) => [l.productId, l.unitPrice, l.lineTotal, l.fromServer]), [
        ['a', 25, 50, true],
        ['b', 10, 10, false],
    ]);
    assert.deepEqual(pricedLines(lines, null).map((l) => l.lineTotal), [40, 10]);
});

test('a product the server no longer sells is found by its id, and the message loses the id', () => {
    const msg = 'المنتج غير متوفر: 6aa40f09b784c1b62e8a4649';
    assert.equal(unavailableId(msg, ['x', '6aa40f09b784c1b62e8a4649']), '6aa40f09b784c1b62e8a4649');
    assert.equal(unavailableId(msg, ['x']), null);
    assert.equal(unavailableId('عدد كبير من الطلبات', ['x']), null);
    assert.equal(cleanError(msg), 'المنتج غير متوفر');
    assert.equal(cleanError('السلة فارغة'), 'السلة فارغة');
});

test('the order key lives until an order succeeds, for the same bag', () => {
    let n = 0;
    const mint = () => `key${++n}`;
    const first = orderKeyFor(null, '[a]', mint);
    assert.deepEqual(first, { items: '[a]', key: 'key1' });
    assert.deepEqual(orderKeyFor(first, '[a]', mint), first, 'same bag, same key — a retry after a reload');
    assert.deepEqual(orderKeyFor(first, '[a,b]', mint), { items: '[a,b]', key: 'key2' }, 'another bag, a new key');
});

test('the shopper’s IP from the proxy headers, first hop only, or nothing', () => {
    assert.equal(clientIpFrom({ 'x-forwarded-for': '203.0.113.7, 10.0.0.1' }), '203.0.113.7');
    assert.equal(clientIpFrom({ 'x-real-ip': '2001:db8::1' }), '2001:db8::1');
    assert.equal(clientIpFrom({ 'x-forwarded-for': 'garbage' }), '');
    assert.equal(clientIpFrom({}), '');
});
