import test from 'node:test';
import assert from 'node:assert/strict';

import { slugify, comparisonRows } from './inspired.ts';

const p = (id, name, house, price = 20) => ({
    _id: id,
    currentPrice: price,
    inStock: true,
    product: { _id: `p${id}`, slug: id, name: { ar: id }, inspiredBy: name ? { name, house } : null, company: { _id: 'c', name: { ar: 'لطافة' } } },
});

test('slugify: Latin lowercased with dashes, Arabic kept', () => {
    assert.equal(slugify('Aventus'), 'aventus');
    assert.equal(slugify('  Ultra   Male! '), 'ultra-male');
    assert.equal(slugify("Kilian Angels' Share"), 'kilian-angels-share');
    assert.equal(slugify('عود ملكي'), 'عود-ملكي');
});

test('alternatives to one original share a row; others are left out', () => {
    const rows = comparisonRows([p('a', 'Aventus', 'Creed'), p('b', 'aventus ', 'Creed'), p('c', null), p('d', 'Ultra Male', 'Jean Paul Gaultier')]);
    assert.deepEqual(rows.map((r) => [r.anchor, r.alternatives.map((x) => x._id)]), [
        ['aventus', ['a', 'b']],
        ['ultra-male', ['d']],
    ]);
    assert.equal(rows[0].original, 'Aventus');
    assert.equal(rows[0].house, 'Creed');
});

test('rows are sorted by house, then by original', () => {
    const rows = comparisonRows([p('x', 'Sauvage', 'Dior'), p('y', 'Aventus', 'Creed'), p('z', 'Fahrenheit', 'Dior')]);
    assert.deepEqual(rows.map((r) => r.original), ['Aventus', 'Fahrenheit', 'Sauvage']);
});
