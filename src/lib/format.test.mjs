import test from 'node:test';
import assert from 'node:assert/strict';

import { formatPrice, formatNumber } from './format.ts';

test('Arabic prices: Arabic-Indic digits, two decimals, د.أ', () => {
    assert.equal(formatPrice(15, 'ar'), '١٥٫٠٠ د.أ');
    assert.equal(formatPrice(23.5, 'ar'), '٢٣٫٥٠ د.أ');
});

test('English prices: JOD and two decimals', () => {
    assert.equal(formatPrice(15, 'en'), 'JOD 15.00');
    assert.equal(formatPrice(23.5, 'en'), 'JOD 23.50');
    assert.equal(formatPrice(1234, 'en'), 'JOD 1,234.00');
});

test('numbers follow the locale', () => {
    assert.equal(formatNumber(241, 'ar'), '٢٤١');
    assert.equal(formatNumber(241, 'en'), '241');
});
