import test from 'node:test';
import assert from 'node:assert/strict';

import { flightFrames, launchBox } from './flyToBag.ts';

const centre = (b) => ({ x: b.left + b.width / 2, y: b.top + b.height / 2 });
const parse = (transform) => {
    const m = transform.match(/translate\(([-\d.]+)px, ([-\d.]+)px\) scale\(([-\d.]+)\)/);
    return { x: Number(m[1]), y: Number(m[2]), s: Number(m[3]) };
};

const card = { left: 100, top: 400, width: 200, height: 200 };
const bag = { left: 40, top: 12, width: 40, height: 40 };

test('flightFrames: the bottle starts where the picture is, at its own size', () => {
    const first = parse(flightFrames(card, bag)[0].transform);
    assert.deepEqual(first, { x: 0, y: 0, s: 1 });
    assert.equal(flightFrames(card, bag)[0].opacity, 1);
});

test('flightFrames: it lands on the middle of the bag, small enough to drop in', () => {
    const frames = flightFrames(card, bag);
    const last = parse(frames.at(-1).transform);
    const from = centre(card);
    const to = centre(bag);
    assert.ok(Math.abs(from.x + last.x - to.x) < 0.01);
    assert.ok(Math.abs(from.y + last.y - to.y) < 0.01);
    assert.ok(last.s * card.width <= 24);
    assert.ok(frames.at(-1).opacity < 1);
});

test('flightFrames: it shrinks all the way, never growing back', () => {
    const scales = flightFrames(card, bag).map((f) => parse(f.transform).s);
    for (let i = 1; i < scales.length; i++) assert.ok(scales[i] <= scales[i - 1]);
});

test('flightFrames: it rises in an arc on the way, even to a bag below it', () => {
    const below = { left: 180, top: 800, width: 40, height: 40 };
    const ys = flightFrames(card, below).map((f) => parse(f.transform).y);
    assert.ok(Math.min(...ys) < 0, 'goes up before coming down');
});

test('launchBox: a picture in view is used as it is', () => {
    assert.deepEqual(launchBox(card, { width: 1280, height: 800 }, null), card);
});

test('launchBox: a picture scrolled away launches from the button instead', () => {
    const gallery = { left: 0, top: -700, width: 400, height: 400 };
    const button = { left: 20, top: 600, width: 300, height: 56 };
    const box = launchBox(gallery, { width: 400, height: 800 }, button);
    assert.deepEqual(centre(box), centre(button));
    assert.ok(box.width <= 120 && box.width === box.height);
});

test('launchBox: a picture scrolled away and no button gives no flight', () => {
    assert.equal(launchBox({ left: 0, top: -700, width: 400, height: 400 }, { width: 400, height: 800 }, null), null);
});
