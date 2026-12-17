import test from 'node:test';
import assert from 'node:assert/strict';

import { fillFacts } from './pages.ts';
import { faq, staticPages } from '../content/pages.ts';

const store = {
    whatsapp: '0790205333',
    delivery: { fee: 2, freeOver: 50 },
    theme: { contact: { address: 'اربد - دوار الثقافة', hours: 'كل يوم 10 - 2' } },
};

test('every fact is filled', () => {
    const text = 'التوصيل {deliveryFee}. مجاني فوق {freeOver}. واتساب {whatsapp}. العنوان {address}. الدوام {hours}.';
    assert.equal(fillFacts(text, store, 'ar'), 'التوصيل ٢٫٠٠\u00a0د.أ. مجاني فوق ٥٠٫٠٠\u00a0د.أ. واتساب 0790205333. العنوان اربد - دوار الثقافة. الدوام كل يوم 10 - 2.');
    assert.equal(fillFacts('Delivery is {deliveryFee}.', store, 'en'), 'Delivery is JOD\u00a02.00.');
});

test('a free delivery fee reads as free', () => {
    const free = { ...store, delivery: { fee: 0, freeOver: null } };
    assert.equal(fillFacts('Delivery is {deliveryFee}.', free, 'en'), 'Delivery is free.');
    assert.equal(fillFacts('التوصيل {deliveryFee}.', free, 'ar'), 'التوصيل مجاني.');
});

test('a missing fact drops the sentence that holds it, and only that one', () => {
    const noThreshold = { ...store, delivery: { fee: 2, freeOver: null } };
    assert.equal(fillFacts('Delivery is {deliveryFee}. Free over {freeOver}. We answer on WhatsApp.', noThreshold, 'en'), 'Delivery is JOD\u00a02.00. We answer on WhatsApp.');
    assert.equal(fillFacts('التوصيل {deliveryFee}. مجاني فوق {freeOver}؟ نرد دائماً.', noThreshold, 'ar'), 'التوصيل ٢٫٠٠\u00a0د.أ. نرد دائماً.');
    assert.equal(fillFacts('Find us at {address}.', { delivery: store.delivery, theme: {} }, 'en'), '');
});

const texts = (value, where, out = []) => {
    if (value && typeof value === 'object' && 'ar' in value && 'en' in value) out.push([value, where]);
    else if (value && typeof value === 'object') for (const [k, v] of Object.entries(value)) texts(v, `${where}.${k}`, out);
    return out;
};
const facts = (s) => (s.match(/\{\w+\}/g) || []).sort().join(',');

test('the pages are written in both languages, with the same facts in each', () => {
    const all = texts({ faq, staticPages }, 'pages');
    assert.ok(all.length > 40);
    for (const [{ ar, en }, where] of all) {
        assert.ok(ar.trim() && en.trim(), where);
        assert.equal(facts(ar), facts(en), `${where}: facts differ`);
        assert.doesNotMatch(ar + en, /د\.أ|JOD/, `${where}: a typed price`);
    }
    for (const key of ['about', 'shipping-returns', 'privacy', 'terms']) assert.ok(staticPages[key], key);
});

test('with free delivery for everyone, the threshold sentence is dropped', () => {
    const free = { ...store, delivery: { fee: 0, freeOver: 50 } };
    assert.equal(fillFacts('Delivery is {deliveryFee}. Free on orders from {freeOver}.', free, 'en'), 'Delivery is free.');
});
