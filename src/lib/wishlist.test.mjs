import test from 'node:test';
import assert from 'node:assert/strict';

import { parseIds, inOrder, withoutMissing } from './wishlist.ts';

const id = (n) => String(n).padStart(24, 'a');

test('parseIds keeps valid listing ids once, in order, at most 60', () => {
    assert.deepEqual(parseIds(`${id(1)},nope,${id(2)},${id(1)}`), [id(1), id(2)]);
    assert.deepEqual(parseIds(null), []);
    const many = Array.from({ length: 80 }, (_, i) => id(i + 100)).join(',');
    assert.equal(parseIds(many).length, 60);
});

test('inOrder lists the found perfumes in the order they were hearted', () => {
    const items = [{ _id: id(3) }, { _id: id(1) }];
    assert.deepEqual(inOrder(items, [id(1), id(2), id(3)]).map((i) => i._id), [id(1), id(3)]);
});

test('withoutMissing forgets the asked ids the store no longer shows, and keeps hearts added since', () => {
    const asked = [id(1), id(2), id(3)];
    const found = [id(1), id(3)];
    assert.deepEqual(withoutMissing([id(1), id(2), id(3), id(4)], asked, found), [id(1), id(3), id(4)]);
    assert.deepEqual(withoutMissing([id(1)], [id(1)], [id(1)]), [id(1)]);
});
