import test from 'node:test';
import assert from 'node:assert/strict';

import { allowedSource, needsImage, withImage } from './lib.mjs';

test('allowedSource: never Oscar, only https', () => {
    assert.equal(allowedSource('https://oscarfragrance.com/x.jpg'), false);
    assert.equal(allowedSource('https://cdn.oscarfragrance.com/x.jpg'), false);
    assert.equal(allowedSource('https://www.OscarFragrance.com/x.jpg'), false);
    assert.equal(allowedSource('http://brand.com/x.jpg'), false);
    assert.equal(allowedSource('data:image/png;base64,AAAA'), false);
    assert.equal(allowedSource('not a url'), false);
    assert.equal(allowedSource('https://lattafa.com/x.jpg'), true);
    assert.equal(allowedSource('https://notoscarfragrance.com/x.jpg'), true, 'a different site whose name merely ends the same');
});

const item = (product) => ({ product: { slug: 'asad', ...product } });

test('needsImage: only when the card would show the placeholder', () => {
    assert.equal(needsImage(item({}), {}), true);
    assert.equal(needsImage(item({ images: [{ sortOrder: 0, variants: { card: { url: 'https://img/x.webp' } } }] }), {}), false);
    assert.equal(needsImage(item({ photo: 'https://res.cloudinary.com/x.jpg' }), {}), false);
    assert.equal(needsImage(item({}), { asad: '/products/asad.webp' }), false);
});

test('withImage adds the local picture and keeps the keys sorted', () => {
    const next = withImage({ zed: '/products/zed.webp', asad: '/products/asad.webp' }, 'musk');
    assert.deepEqual(Object.keys(next), ['asad', 'musk', 'zed']);
    assert.equal(next.musk, '/products/musk.webp');
});
