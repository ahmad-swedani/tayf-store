import test from 'node:test';
import assert from 'node:assert/strict';

import { serverReadHeaders } from './serverKey.ts';

test("the site's own reads carry the server key, and never a shopper IP", () => {
    assert.deepEqual(serverReadHeaders('k-123'), { 'X-Storefront-Key': 'k-123' });
});

test('no key set: nothing is sent', () => {
    assert.deepEqual(serverReadHeaders(undefined), {});
    assert.deepEqual(serverReadHeaders(''), {});
});
