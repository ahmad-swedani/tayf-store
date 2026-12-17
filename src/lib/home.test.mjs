import test from 'node:test';
import assert from 'node:assert/strict';

import { homeSections, pickFeatured } from './home.ts';

const item = (id, inStock = true) => ({ _id: id, inStock, currentPrice: 10, product: { _id: id, name: { ar: id } } });

test('nothing published: every section undefined', () => {
    assert.deepEqual(homeSections({ sections: [] }), { hero: undefined, featured: undefined, testimonials: undefined });
    assert.deepEqual(homeSections(undefined), { hero: undefined, featured: undefined, testimonials: undefined });
});

test('the composer’s hero, featured products and testimonials are read', () => {
    const home = {
        sections: [
            { key: 'a', type: 'hero_slider', props: { slides: [{ headline: { ar: 'عنوان' } }] } },
            { key: 'b', type: 'featured_products', props: { products: [item('p1'), item('p2')] } },
            { key: 'c', type: 'testimonials', props: { items: [{ name: 'سارة', text: { ar: 'رائع' }, rating: 5 }] } },
        ],
    };
    const s = homeSections(home);
    assert.equal(s.hero.slides[0].headline.ar, 'عنوان');
    assert.deepEqual(s.featured.map((p) => p._id), ['p1', 'p2']);
    assert.equal(s.testimonials[0].name, 'سارة');
});

test('pickFeatured: the composer’s products first, else the first six in stock', () => {
    const items = [item('a', false), item('b'), item('c'), item('d'), item('e'), item('f'), item('g'), item('h')];
    assert.deepEqual(pickFeatured(undefined, items).map((p) => p._id), ['b', 'c', 'd', 'e', 'f', 'g']);
    assert.deepEqual(pickFeatured([item('z')], items).map((p) => p._id), ['z']);
    assert.deepEqual(pickFeatured([], items).length, 6);
});
