import test from 'node:test';
import assert from 'node:assert/strict';

import { LOCALES, isLocale, pick, localePath, switchLocalePath, needsLocale } from './i18n.ts';
import { ar } from '../dictionaries/ar.ts';
import { en } from '../dictionaries/en.ts';

test('the two locales, Arabic first', () => {
    assert.deepEqual([...LOCALES], ['ar', 'en']);
    assert.equal(isLocale('ar'), true);
    assert.equal(isLocale('fr'), false);
});

test('pick: English only when it is there, else Arabic', () => {
    assert.equal(pick({ ar: 'أ', en: 'A' }, 'en'), 'A');
    assert.equal(pick({ ar: 'أ', en: '  ' }, 'en'), 'أ');
    assert.equal(pick({ ar: 'أ' }, 'en'), 'أ');
    assert.equal(pick({ ar: 'أ', en: 'A' }, 'ar'), 'أ');
    assert.equal(pick(undefined, 'ar'), '');
});

test('paths carry their locale; switching keeps the rest', () => {
    assert.equal(localePath('en', '/products'), '/en/products');
    assert.equal(localePath('ar', '/'), '/ar');
    assert.equal(switchLocalePath('/ar/products/x', 'en'), '/en/products/x');
    assert.equal(switchLocalePath('/ar', 'en'), '/en');
});

test('needsLocale: pages without one are sent to Arabic; assets and the API are not', () => {
    assert.equal(needsLocale('/'), true);
    assert.equal(needsLocale('/products/x'), true);
    assert.equal(needsLocale('/fr/x'), true);
    assert.equal(needsLocale('/ar/products'), false);
    assert.equal(needsLocale('/en'), false);
    assert.equal(needsLocale('/api/products'), false);
    assert.equal(needsLocale('/_next/static/x.js'), false);
    assert.equal(needsLocale('/products/musk.webp'), false);
    assert.equal(needsLocale('/favicon.ico'), false);
});

const keys = (o, p = '') =>
    Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' ? keys(v, `${p}${k}.`) : [`${p}${k}`])).sort();

test('the Arabic and English dictionaries have the same keys', () => {
    assert.deepEqual(keys(en), keys(ar));
});
