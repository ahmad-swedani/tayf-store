import test from 'node:test';
import assert from 'node:assert/strict';

import { formatPrice, formatNumber } from './format.ts';

test('Arabic prices: Arabic-Indic digits, two decimals, د.أ', () => {
    assert.equal(formatPrice(15, 'ar'), '١٥٫٠٠\u00a0د.أ');
    assert.equal(formatPrice(23.5, 'ar'), '٢٣٫٥٠\u00a0د.أ');
});

test('English prices: JOD and two decimals', () => {
    assert.equal(formatPrice(15, 'en'), 'JOD\u00a015.00');
    assert.equal(formatPrice(23.5, 'en'), 'JOD\u00a023.50');
    assert.equal(formatPrice(1234, 'en'), 'JOD\u00a01,234.00');
});

test('numbers follow the locale', () => {
    assert.equal(formatNumber(241, 'ar'), '٢٤١');
    assert.equal(formatNumber(241, 'en'), '241');
});

test('the currency never wraps away from its number', () => {
    assert.match(formatPrice(2, 'ar'), /^\S+\u00a0د\.أ$/);
    assert.match(formatPrice(2, 'en'), /^JOD\u00a0\S+$/);
});
