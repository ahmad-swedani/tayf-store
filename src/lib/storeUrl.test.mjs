import test from 'node:test';
import assert from 'node:assert/strict';

process.env.STORE_API_URL = 'http://localhost:3001/';
process.env.STORE_SLUG = 'tayf';
const { storeUrl } = await import('./storeUrl.ts');

// The store API this site reads (POS-be /api/v1/store/:slug, docs/API_DOCS.md).

test('a path and its query; lists comma-joined, empty values dropped', () => {
    assert.equal(
        storeUrl('/products', { family: ['woody', 'oud'], page: 2, search: '' }),
        'http://localhost:3001/api/v1/store/tayf/products?family=woody%2Coud&page=2',
    );
});

test('no query, no question mark; undefined, false and empty lists dropped', () => {
    assert.equal(storeUrl('/'), 'http://localhost:3001/api/v1/store/tayf/');
    assert.equal(
        storeUrl('/products', { inStock: false, onSale: undefined, accord: [], facets: true }),
        'http://localhost:3001/api/v1/store/tayf/products?facets=true',
    );
});

test('a path segment is encoded', () => {
    assert.equal(
        storeUrl(`/products/${encodeURIComponent('عطر')}`),
        'http://localhost:3001/api/v1/store/tayf/products/%D8%B9%D8%B7%D8%B1',
    );
});
