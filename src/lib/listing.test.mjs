import test from 'node:test';
import assert from 'node:assert/strict';

import { listingQuery, toggleFilter, PAGE_SIZE } from './listing.ts';

test('the page’s own params become the API’s, with facets and the page size', () => {
    const { api, active } = listingQuery({ family: 'woody,oud', gender: 'men', inStock: 'true', page: '2' });
    assert.equal(api.family, 'woody,oud');
    assert.equal(api.gender, 'men');
    assert.equal(api.inStock, 'true');
    assert.equal(api.facets, 1);
    assert.equal(api.limit, PAGE_SIZE);
    assert.equal(api.page, 2);
    assert.deepEqual(active.family, ['woody', 'oud']);
});

test('an unknown sort, gender or flag is dropped; unknown params are ignored', () => {
    const { api } = listingQuery({ sort: 'bogus', gender: 'kids', inStock: 'yes', tenant: 'x' });
    assert.equal(api.sort, undefined);
    assert.equal(api.gender, undefined);
    assert.equal(api.inStock, undefined);
    assert.equal(api.tenant, undefined);
    assert.equal(listingQuery({ sort: 'price-asc' }).api.sort, 'price-asc');
});

test('a param given twice (?family=a&family=b) reads as a list', () => {
    assert.deepEqual(listingQuery({ family: ['woody', 'oud'] }).active.family, ['woody', 'oud']);
});

test('toggleFilter adds and removes a value, and always returns to page 1', () => {
    const add = toggleFilter(new URLSearchParams('family=woody&page=3'), 'family', 'oud');
    assert.equal(add.get('family'), 'woody,oud');
    assert.equal(add.get('page'), null);
    const remove = toggleFilter(add, 'family', 'woody');
    assert.equal(remove.get('family'), 'oud');
    const last = toggleFilter(remove, 'family', 'oud');
    assert.equal(last.has('family'), false);
    assert.equal(toggleFilter(new URLSearchParams(''), 'inStock', 'true').get('inStock'), 'true');
    assert.equal(toggleFilter(new URLSearchParams('inStock=true'), 'inStock', 'true').has('inStock'), false);
});

test('a category is passed through (the home’s category links)', () => {
    assert.equal(listingQuery({ category: 'perfume' }).api.category, 'perfume');
    assert.equal(listingQuery({ category: 'per fume!' }).api.category, undefined);
});

test('fixed params win over the URL and are not shown as the shopper’s own', () => {
    const { api, active } = listingQuery({ company: 'other', family: 'woody' }, { company: 'ibraq' });
    assert.equal(api.company, 'ibraq');
    assert.equal(api.family, 'woody');
    assert.equal(active.company, undefined);
});
