import test from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';

import { verifyRevalidate } from './revalidate.ts';

const SECRET = 's3cret';
const NOW = Date.parse('2026-12-17T10:00:00Z');
const sign = (body, secret = SECRET) => `sha256=${createHmac('sha256', secret).update(body).digest('hex')}`;
const body = (over = {}) => JSON.stringify({ slug: 'tayf', scopes: ['catalogue', 'store'], sentAt: new Date(NOW - 60_000).toISOString(), ...over });

test('a signed, fresh body is accepted with its known scopes', () => {
    const raw = body({ scopes: ['catalogue', 'store', 'nonsense'] });
    assert.deepEqual(verifyRevalidate(raw, sign(raw), SECRET, NOW), { ok: true, scopes: ['catalogue', 'store'] });
});

test('a wrong signature, another secret or a malformed header is refused', () => {
    const raw = body();
    assert.equal(verifyRevalidate(raw, sign(raw, 'other'), SECRET, NOW).ok, false);
    assert.equal(verifyRevalidate(raw, 'sha256=zz', SECRET, NOW).ok, false);
    assert.equal(verifyRevalidate(raw, '', SECRET, NOW).ok, false);
    assert.equal(verifyRevalidate(raw, sign(raw), '', NOW).ok, false);
});

test('a body older than five minutes, or from the future, is refused', () => {
    const old = body({ sentAt: new Date(NOW - 6 * 60_000).toISOString() });
    assert.equal(verifyRevalidate(old, sign(old), SECRET, NOW).ok, false);
    const ahead = body({ sentAt: new Date(NOW + 2 * 60_000).toISOString() });
    assert.equal(verifyRevalidate(ahead, sign(ahead), SECRET, NOW).ok, false);
});

test('a body that is not JSON is refused even when signed', () => {
    assert.equal(verifyRevalidate('nope', sign('nope'), SECRET, NOW).ok, false);
});
