import test from 'node:test';
import assert from 'node:assert/strict';

import { GOVERNORATES, normalisePhone, validateOrderForm, orderBody } from './orderForm.ts';

const form = (over = {}) => ({ name: 'سارة', phone: '0791234567', city: 'Irbid', area: 'الحصن', street: '', notes: '', payment: 'cash', ...over });

test('the twelve governorates the server takes, each with both names', () => {
    assert.deepEqual(GOVERNORATES.map((g) => g.value), ['Amman', 'Irbid', 'Zarqa', 'Mafraq', 'Ajloun', 'Jerash', 'Madaba', 'Balqa', 'Karak', 'Tafileh', "Ma'an", 'Aqaba']);
    assert.ok(GOVERNORATES.every((g) => g.ar && g.en));
});

test('a Jordanian mobile in any usual spelling becomes 07XXXXXXXX', () => {
    assert.equal(normalisePhone('+962 79 123 4567'), '0791234567');
    assert.equal(normalisePhone('00962791234567'), '0791234567');
    assert.equal(normalisePhone('079-123-4567'), '0791234567');
    assert.equal(normalisePhone('٠٧٩١٢٣٤٥٦٧'), '0791234567');
    assert.equal(normalisePhone('12345'), '12345');
});

test('a valid form passes; each missing or wrong field is named in Arabic', () => {
    assert.equal(validateOrderForm(form()), null);
    assert.deepEqual(validateOrderForm(form({ name: ' ' })), { field: 'name', message: 'اكتب اسمك' });
    assert.deepEqual(validateOrderForm(form({ phone: '0661234567' })), { field: 'phone', message: 'رقم الواتساب غير صحيح، مثال 0791234567' });
    assert.deepEqual(validateOrderForm(form({ city: 'Paris' })), { field: 'city', message: 'اختر المحافظة' });
    assert.deepEqual(validateOrderForm(form({ area: '', street: '' })), { field: 'area', message: 'اكتب المنطقة أو العنوان' });
    assert.equal(validateOrderForm(form({ phone: '+962 77 123 4567' })), null);
});

test('orderBody is what POST /orders takes, for cash and for CliQ', () => {
    const items = [{ productId: 'p1', quantity: 2 }];
    assert.deepEqual(orderBody(form({ phone: '+962 79 123 4567', notes: 'بعد العصر' }), items), {
        items,
        customer: { name: 'سارة', phone: '0791234567' },
        address: { city: 'Irbid', area: 'الحصن', street: '', notes: 'بعد العصر' },
        payment: { method: 'cash' },
    });
    assert.deepEqual(orderBody(form({ payment: 'cliq' }), items, 'CliQ').payment, { method: 'transfer', service: 'CliQ' });
});
