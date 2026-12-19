import test from 'node:test';
import assert from 'node:assert/strict';

import { listingQuery, toggleFilter, PAGE_SIZE, SEARCH_FROM, matchOptions, foldText } from './listing.ts';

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

// --- the search above a long filter list ---

const brands = [
    { value: 'al-aqeeq', label: 'العقيق', keywords: ['Al Aqeeq'] },
    { value: 'lattafa', label: 'لطافة', keywords: ['Lattafa'] },
    { value: 'ibrahim-al-qurashi', label: 'ابراهيم القرشي', keywords: ['Ibrahim Al Qurashi'] },
    { value: 'ard-al-zaafaran', label: 'أرض الزعفران', keywords: ['Ard Al Zaafaran'] },
    { value: 'my-rose', label: 'ماي روز' },
];
const none = () => false;
const values = (list) => list.map((o) => o.value);

test('only a list long enough gets a search box', () => {
    assert.equal(SEARCH_FROM, 10);
});

test('an empty or blank query shows every option, in order', () => {
    assert.deepEqual(matchOptions(brands, '', none), brands);
    assert.deepEqual(matchOptions(brands, '   ', none), brands);
});

test('a few letters from anywhere in the name find it', () => {
    assert.deepEqual(values(matchOptions(brands, 'عقيق', none)), ['al-aqeeq']);
    assert.deepEqual(values(matchOptions(brands, 'روز', none)), ['my-rose']);
});

test('Arabic is matched however the shopper types the letter forms, marks and spaces', () => {
    // ة/ه
    assert.deepEqual(values(matchOptions(brands, 'لطافه', none)), ['lattafa']);
    // أ إ آ / ا, both ways
    assert.deepEqual(values(matchOptions(brands, 'ارض', none)), ['ard-al-zaafaran']);
    assert.deepEqual(values(matchOptions(brands, 'إبراهيم', none)), ['ibrahim-al-qurashi']);
    // diacritics and tatweel
    assert.deepEqual(values(matchOptions(brands, 'لَطـافة', none)), ['lattafa']);
    // doubled spaces
    assert.deepEqual(values(matchOptions(brands, 'ماي   روز', none)), ['my-rose']);
});

test('the other language’s name finds it too, in any case', () => {
    assert.deepEqual(values(matchOptions(brands, 'LATT', none)), ['lattafa']);
    assert.deepEqual(values(matchOptions(brands, 'al aqeeq', none)), ['al-aqeeq']);
});

test('a ticked option stays in view whatever is typed, so it can be unticked', () => {
    const chosen = (v) => v === 'my-rose';
    assert.deepEqual(values(matchOptions(brands, 'لطافة', chosen)), ['lattafa', 'my-rose']);
    assert.deepEqual(values(matchOptions(brands, 'zzz', chosen)), ['my-rose']);
});

test('nothing matching is an empty list', () => {
    assert.deepEqual(matchOptions(brands, 'شانيل', none), []);
});

test('foldText: the folding the search compares on', () => {
    assert.equal(foldText('  أإآٱ ة ى ؤ ئ '), 'اااا ه ي و ي');
    assert.equal(foldText('Al-Aqeeq'), 'al aqeeq');
});
