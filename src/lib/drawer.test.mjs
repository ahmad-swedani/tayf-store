import test from 'node:test';
import assert from 'node:assert/strict';

import { freeProgress, pickSuggestions, dragDistance, shouldDismiss } from './drawer.ts';

test('freeProgress: how much is left to free delivery, and how full the bar is', () => {
    assert.deepEqual(freeProgress(25, 40), { remaining: 15, percent: 62.5 });
    assert.deepEqual(freeProgress(50, 40), { remaining: 0, percent: 100 });
    assert.deepEqual(freeProgress(0, 40), { remaining: 40, percent: 0 });
});

test('freeProgress: no free-delivery threshold, or no total yet, draws no bar', () => {
    assert.equal(freeProgress(25, null), null);
    assert.equal(freeProgress(null, 40), null);
    assert.equal(freeProgress(25, 0), null);
});

const item = (id, inStock = true) => ({ _id: id, inStock, currentPrice: 20, product: { _id: 'p' + id, name: { ar: id } } });

test('pickSuggestions: the first perfumes in stock that are not already in the bag', () => {
    const items = [item('a'), item('b', false), item('c'), item('d'), item('e')];
    assert.deepEqual(
        pickSuggestions(items, ['c']).map((i) => i._id),
        ['a', 'd'],
    );
    assert.deepEqual(
        pickSuggestions(items, [], 3).map((i) => i._id),
        ['a', 'c', 'd'],
    );
    assert.deepEqual(pickSuggestions([], ['a']), []);
});

test('dragDistance: only a pull toward the closed side moves the drawer', () => {
    // On the left (Arabic), closing is a pull to the left.
    assert.equal(dragDistance(-80, 'left'), 80);
    assert.equal(dragDistance(60, 'left'), 0);
    // On the right (English), closing is a pull to the right.
    assert.equal(dragDistance(80, 'right'), 80);
    assert.equal(dragDistance(-60, 'right'), 0);
});

test('shouldDismiss: a long pull, or a quick flick, closes; a nudge springs back', () => {
    assert.equal(shouldDismiss(160, 400, 600), true); // past 35% of the width
    assert.equal(shouldDismiss(60, 400, 80), true); // a flick: 0.75 px/ms
    assert.equal(shouldDismiss(60, 400, 600), false); // slow and short
    assert.equal(shouldDismiss(8, 400, 10), false); // a tap is not a flick
});
