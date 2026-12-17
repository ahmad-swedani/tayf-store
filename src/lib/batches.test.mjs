import test from 'node:test';
import assert from 'node:assert/strict';

import { inBatches } from './batches.ts';

test('inBatches: runs at most `size` at once and keeps the order', async () => {
    let running = 0;
    let peak = 0;
    const out = await inBatches([1, 2, 3, 4, 5, 6, 7], 3, async (n) => {
        running++;
        peak = Math.max(peak, running);
        await new Promise((r) => setTimeout(r, 5));
        running--;
        return n * 10;
    });
    assert.deepEqual(out, [10, 20, 30, 40, 50, 60, 70]);
    assert.equal(peak, 3);
});
