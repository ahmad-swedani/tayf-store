import test from 'node:test';
import assert from 'node:assert/strict';

import { allowedSource, needsImage, refusedResponse, withImage } from './lib.mjs';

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

test('refusedResponse: where the download ENDED counts, not only where it began', () => {
    const res = (url, status = 200, type = 'image/jpeg') => ({ url, ok: status < 400, status, headers: { get: () => type } });
    assert.equal(refusedResponse(res('https://lattafa.com/x.jpg')), null);
    assert.equal(refusedResponse(res('https://cdn.oscarfragrance.com/x.jpg')), 'source not allowed (after redirect)');
    assert.equal(refusedResponse(res('http://lattafa.com/x.jpg')), 'source not allowed (after redirect)');
    assert.equal(refusedResponse(res('https://lattafa.com/x.jpg', 404)), 'HTTP 404');
    assert.match(refusedResponse(res('https://lattafa.com/x', 200, 'text/html')), /^not an image/);
});

test('allowedSlug: only a worklist slug, only a safe file name', async () => {
    const { allowedSlug } = await import('./lib.mjs');
    const work = new Set(['asad', 'musk-al-layl']);
    assert.equal(allowedSlug('asad', work), true);
    assert.equal(allowedSlug('../../src/app/page', work), false);
    assert.equal(allowedSlug('not-asked', work), false);
    assert.equal(allowedSlug('Asad', new Set(['Asad'])), false, 'lower-case slugs only');
});

test('listAsMissing: a product that already has a picture is not listed as missing', async () => {
    const { listAsMissing } = await import('./lib.mjs');
    assert.equal(listAsMissing('asad', { asad: '/products/asad.webp' }), false);
    assert.equal(listAsMissing('musk', {}), true);
});
