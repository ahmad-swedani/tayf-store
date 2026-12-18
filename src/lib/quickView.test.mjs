import test from 'node:test';
import assert from 'node:assert/strict';

import { summaryOf, quickViewOf } from './quickView.ts';

const DESC =
    '<p><strong>برايم 25 – لابونير (Le Bonheur)</strong><br />100 مل · للجنسين</p>' +
    '<p>جلد ناعم بحلاوة الكراميل… يفتتح برايم 25 بالبرغموت والزعفران.</p>' +
    '<p>عطر جلدي حلو بلمسة متبّلة – فاخر ودافئ، للمساء.</p>' +
    '<p><strong>الأنسب لـ:</strong> الخريف والشتاء<br /><strong>الأداء:</strong> فوحان قوي</p>';

test('summaryOf: the first paragraph of prose, without the name line above it or the labels below', () => {
    assert.equal(summaryOf(DESC), 'جلد ناعم بحلاوة الكراميل… يفتتح برايم 25 بالبرغموت والزعفران.');
});

test('summaryOf: a description written as plain text is used whole', () => {
    assert.equal(summaryOf('Fresh &amp; clean, for <em>every</em> day.'), 'Fresh & clean, for every day.');
});

test('summaryOf: no description, or the POS placeholder, gives nothing', () => {
    assert.equal(summaryOf(''), '');
    assert.equal(summaryOf(undefined), '');
    assert.equal(summaryOf('no description'), '');
});

test('summaryOf: when every paragraph starts with a label, the text of the whole is used', () => {
    assert.equal(summaryOf('<p><strong>Notes:</strong> rose, oud</p>'), 'Notes: rose, oud');
});

const item = {
    _id: 'op1',
    description: { ar: DESC, en: '<p><strong>Prime 25</strong></p><p>Soft leather and caramel.</p>' },
    currentPrice: 25,
    originalPrice: 30,
    inStock: true,
    maxOrderable: 4,
    product: {
        _id: 'p1',
        slug: 'prime-25',
        name: { ar: 'برايم 25', en: 'Prime 25' },
        gender: 'unisex',
        amplitude: 100,
        company: { _id: 'c1', name: { ar: 'لابونير', en: 'Le Bonheur' }, slug: 'le-bonheur' },
        images: [
            {
                imageId: 'i1',
                sortOrder: 0,
                variants: {
                    card: { url: 'https://img.example/card.webp', width: 800, height: 800 },
                    full: { url: 'https://img.example/full.webp', width: 1000, height: 1000 },
                },
            },
        ],
        concentration: 'edp',
        sillage: 'strong',
        longevity: 'very-strong',
        inspiredBy: { name: 'Babycat', house: 'Yves Saint Laurent' },
    },
};
const labels = { ml: 'مل', sillage: 'الفوحان', longevity: 'الثبات' };

test('quickViewOf: what the window shows, in the reader’s language', () => {
    const v = quickViewOf(item, 'ar', {}, labels);
    assert.equal(v.name, 'برايم 25');
    assert.equal(v.brand, 'لابونير');
    assert.equal(v.href, '/ar/products/prime-25');
    assert.equal(v.image, 'https://img.example/full.webp');
    assert.deepEqual(v.chips, ['أو دو بارفان', '١٠٠ مل', 'للجنسين']);
    assert.deepEqual(v.meters, [
        { label: 'الفوحان', value: 'قوي', level: 3 },
        { label: 'الثبات', value: 'قوي جداً', level: 4 },
    ]);
    assert.deepEqual(v.inspired, { name: 'Babycat', house: 'Yves Saint Laurent', href: '/ar/shop#babycat' });
    assert.equal(v.summary, 'جلد ناعم بحلاوة الكراميل… يفتتح برايم 25 بالبرغموت والزعفران.');
    assert.equal(v.inStock, true);
    assert.equal(v.line.productId, 'op1');
    assert.equal(v.line.maxOrderable, 4);
    assert.ok(v.price.includes('٢٥'));
    assert.ok(v.was && v.was.includes('٣٠'));
});

test('quickViewOf: English reads the English description', () => {
    const v = quickViewOf(item, 'en', {}, { ml: 'ml', sillage: 'Sillage', longevity: 'Longevity' });
    assert.equal(v.summary, 'Soft leather and caramel.');
    assert.deepEqual(v.chips, ['Eau de Parfum', '100 ml', 'Unisex']);
});

test('quickViewOf: facts the shop never gave are left out, not guessed', () => {
    const bare = { ...item, originalPrice: undefined, description: undefined, product: { ...item.product, concentration: null, sillage: null, longevity: null, inspiredBy: null, amplitude: undefined, gender: undefined } };
    const v = quickViewOf(bare, 'ar', {}, labels);
    assert.deepEqual(v.chips, []);
    assert.deepEqual(v.meters, []);
    assert.equal(v.inspired, null);
    assert.equal(v.summary, '');
    assert.equal(v.was, null);
});
