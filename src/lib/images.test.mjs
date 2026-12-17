import test from 'node:test';
import assert from 'node:assert/strict';

import { productImage, PLACEHOLDER } from './images.ts';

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
