import test from 'node:test';
import assert from 'node:assert/strict';

import { productFaq, specRows, whatsappOrderText, notifyText, similarText } from './productPage.ts';

const product = (over = {}) => ({
    _id: 'op1',
    currentPrice: 15,
    inStock: true,
    product: {
        _id: 'p1',
        slug: 'the-kingdom',
        name: { ar: 'ذا كينجدوم', en: 'The Kingdom' },
        gender: 'men',
        amplitude: 100,
        company: { _id: 'c', name: { ar: 'لطافة', en: 'Lattafa' } },
        ...over,
    },
});

test('specRows: only the facts the product has, with their names', () => {
    const rows = specRows(product({ concentration: 'edp', longevity: 'strong' }), 'ar');
    assert.deepEqual(rows, [
        { label: 'التركيز', value: 'أو دو بارفان' },
        { label: 'الحجم', value: '١٠٠ مل' },
        { label: 'الجنس', value: 'رجالي' },
        { label: 'الثبات', value: 'قوي' },
    ]);
    assert.deepEqual(specRows(product({ amplitude: undefined, gender: undefined }), 'en'), []);
});

test('productFaq: a question for each thing the product says, none for what it does not', () => {
    const bare = productFaq(product(), 'ar');
    assert.equal(bare.length, 1, 'only the price');
    assert.match(bare[0].a, /١٥٫٠٠\u00a0د\.أ/);
    const full = productFaq(
        product({
            inspiredBy: { name: 'Aventus', house: 'Creed' },
            longevity: 'very-strong',
            notes: [
                { _id: 'n1', position: 'top', name: { ar: 'برغموت', en: 'Bergamot' } },
                { _id: 'n2', position: 'base', name: { ar: 'عنبر', en: 'Amber' } },
            ],
        }),
        'en',
    );
    assert.equal(full.length, 4);
    assert.match(full[0].a, /Bergamot/);
    assert.match(full[1].a, /Aventus by Creed/);
    assert.match(full[2].a, /Very strong/);
});

test('the WhatsApp texts name the perfume, size, price and reference', () => {
    const text = whatsappOrderText(product(), 2, 'ar');
    assert.match(text, /ذا كينجدوم/);
    assert.match(text, /١٠٠ مل/);
    assert.match(text, /× ٢/);
    assert.match(text, /op1/);
    assert.match(notifyText(product(), 'en'), /The Kingdom \(100 ml\)/);
    assert.match(similarText(product(), 'ar'), /ذا كينجدوم/);
});
