import test from 'node:test';
import assert from 'node:assert/strict';

import { productImage, cardPictures, CARD_PICTURES, PLACEHOLDER } from './images.ts';

const v = (url) => ({ url, width: 800, height: 800 });
const base = (over = {}) => ({ product: { slug: 'musk', ...over } });

test('the API image first, in the asked size, falling back to another size', () => {
    const p = base({ images: [{ imageId: 'a', sortOrder: 0, variants: { thumb: v('t.webp'), card: v('c.webp'), full: v('f.webp') } }] });
    assert.equal(productImage(p, 'card'), 'c.webp');
    assert.equal(productImage(p, 'full'), 'f.webp');
    const onlyFull = base({ images: [{ imageId: 'a', sortOrder: 0, variants: { full: v('f.webp') } }] });
    assert.equal(productImage(onlyFull, 'thumb'), 'f.webp');
});

test('the lowest sortOrder image is the cover', () => {
    const p = base({
        images: [
            { imageId: 'b', sortOrder: 1, variants: { card: v('second.webp') } },
            { imageId: 'a', sortOrder: 0, variants: { card: v('first.webp') } },
        ],
    });
    assert.equal(productImage(p, 'card'), 'first.webp');
});

test('then the legacy photos, the single photo, the local file, the placeholder', () => {
    assert.equal(productImage(base({ photos: [{ url: 'cloud.jpg' }] }), 'card'), 'cloud.jpg');
    assert.equal(productImage(base({ photo: 'old.jpg' }), 'card'), 'old.jpg');
    assert.equal(productImage(base(), 'card', { musk: '/products/musk.webp' }), '/products/musk.webp');
    assert.equal(productImage(base(), 'card', {}), PLACEHOLDER);
});

// --- the pictures a card can be swiped through ---

test('a card swipes through the store’s own pictures in their order, in the card size', () => {
    const p = base({
        images: [
            { imageId: 'c', sortOrder: 2, variants: { card: v('box.webp') } },
            { imageId: 'a', sortOrder: 0, variants: { card: v('jar.webp') } },
            { imageId: 'b', sortOrder: 1, variants: { full: v('jar-and-box-full.webp') } },
        ],
    });
    assert.deepEqual(cardPictures(p), ['jar.webp', 'jar-and-box-full.webp', 'box.webp']);
});

test('with none of its own, the older photos, else the one picture the card shows today', () => {
    assert.deepEqual(cardPictures(base({ photos: [{ url: 'a.jpg' }, { url: '' }, { url: 'b.jpg' }] })), ['a.jpg', 'b.jpg']);
    assert.deepEqual(cardPictures(base({ photo: 'old.jpg' })), ['old.jpg']);
    assert.deepEqual(cardPictures(base(), { musk: '/products/musk.webp' }), ['/products/musk.webp']);
    assert.deepEqual(cardPictures(base()), [PLACEHOLDER]);
});

test('a card carries a few pictures at most, so a grid stays light', () => {
    assert.equal(CARD_PICTURES, 5);
    const many = base({ images: Array.from({ length: 9 }, (_, i) => ({ imageId: String(i), sortOrder: i, variants: { card: v(`${i}.webp`) } })) });
    assert.deepEqual(cardPictures(many), ['0.webp', '1.webp', '2.webp', '3.webp', '4.webp']);
});

test('the same picture twice is shown once', () => {
    const p = base({ images: [0, 1].map((i) => ({ imageId: String(i), sortOrder: i, variants: { card: v('same.webp') } })) });
    assert.deepEqual(cardPictures(p), ['same.webp']);
});

test('the first card picture is always the card’s cover', () => {
    for (const p of [base({ photos: [{ url: 'a.jpg' }] }), base({ images: [{ imageId: 'a', sortOrder: 0, variants: { full: v('f.webp') } }] }), base()]) {
        assert.equal(cardPictures(p)[0], productImage(p, 'card'));
    }
});
