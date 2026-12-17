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

test('categoryMeta: an empty way in is not indexed; an occasion points at its /shop hub', async () => {
    const { categoryMeta } = await import('./scopes.ts');
    const facets = { categories: [{ slug: 'perfume', count: 540 }], families: [{ value: 'oud', count: 15 }], seasons: [], occasions: [{ value: 'evening', count: 244 }], genders: { men: 3, women: 0, unisex: 1 } };
    assert.deepEqual(categoryMeta({ kind: 'family', value: 'oud' }, facets), { index: true, canonical: null });
    assert.deepEqual(categoryMeta({ kind: 'family', value: 'oriental' }, facets), { index: false, canonical: null });
    assert.deepEqual(categoryMeta({ kind: 'gender', value: 'women' }, facets), { index: false, canonical: null });
    assert.deepEqual(categoryMeta({ kind: 'category', value: 'perfume' }, facets), { index: true, canonical: null });
    assert.deepEqual(categoryMeta({ kind: 'occasion', value: 'evening' }, facets), { index: true, canonical: '/shop/evening' });
    assert.deepEqual(categoryMeta({ kind: 'family', value: 'oud' }, null), { index: true, canonical: null }, 'no facets: no verdict');
});
