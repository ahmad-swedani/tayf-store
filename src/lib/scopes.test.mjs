import test from 'node:test';
import assert from 'node:assert/strict';

import { resolveCategory } from './scopes.ts';

const storeCategories = [
    { _id: 'c1', slug: 'perfume', name: { ar: 'عطور', en: 'Perfume' } },
    { _id: 'c2', slug: 'musk', name: { ar: 'مسك', en: 'Musk' } },
];

test('the shop’s own category comes first', () => {
    assert.deepEqual(resolveCategory('perfume', storeCategories), { kind: 'category', value: 'perfume', query: { category: 'perfume' } });
});

test('then the families, seasons, occasions and genders', () => {
    assert.deepEqual(resolveCategory('woody', storeCategories).query, { family: 'woody' });
    assert.equal(resolveCategory('woody', storeCategories).kind, 'family');
    assert.deepEqual(resolveCategory('winter', storeCategories).query, { season: 'winter' });
    assert.deepEqual(resolveCategory('evening', storeCategories).query, { occasion: 'evening' });
    assert.deepEqual(resolveCategory('men', storeCategories).query, { gender: 'men' });
});

test('a shop category named like a family wins over the family', () => {
    const shop = [...storeCategories, { _id: 'c3', slug: 'oud', name: { ar: 'عود', en: 'Oud' } }];
    assert.equal(resolveCategory('oud', shop).kind, 'category');
});

test('anything else is no category', () => {
    assert.equal(resolveCategory('xyz', storeCategories), null);
    assert.equal(resolveCategory('', storeCategories), null);
});

test('names every object has are not categories — /categories/constructor is a 404', () => {
    for (const slug of ['constructor', 'toString', '__proto__', 'valueOf', 'hasOwnProperty']) {
        assert.equal(resolveCategory(slug, []), null, slug);
    }
});
