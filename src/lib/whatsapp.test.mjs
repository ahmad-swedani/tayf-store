import test from 'node:test';
import assert from 'node:assert/strict';

import { waNumber, waLink } from './whatsapp.ts';

test('a Jordanian number in any usual spelling becomes wa.me digits', () => {
    assert.equal(waNumber('0790205333'), '962790205333');
    assert.equal(waNumber('+962 79 020 5333'), '962790205333');
    assert.equal(waNumber('00962790205333'), '962790205333');
    assert.equal(waNumber('962790205333'), '962790205333');
    assert.equal(waNumber(''), '');
    assert.equal(waNumber(undefined), '');
});

test('waLink carries the prefilled text, or nothing without a number', () => {
    assert.equal(waLink('0790205333', 'مرحبا'), 'https://wa.me/962790205333?text=%D9%85%D8%B1%D8%AD%D8%A8%D8%A7');
    assert.equal(waLink('', 'x'), null);
});
