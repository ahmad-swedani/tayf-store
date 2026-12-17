import test from 'node:test';
import assert from 'node:assert/strict';

import { playlists } from '../content/playlists.ts';
import { articles } from '../content/journal.ts';
import { listingQuery } from './listing.ts';

// The editorial content: every text in both languages, product queries the
// list accepts, and no typed prices (an article's prices come from the API).

const both = (x, where) => {
    assert.ok(x && typeof x.ar === 'string' && x.ar.trim(), `${where}: ar`);
    assert.ok(typeof x.en === 'string' && x.en.trim(), `${where}: en`);
};
const acceptsAll = (query, where) => {
    const raw = Object.fromEntries(new URLSearchParams(query));
    const { api } = listingQuery(raw);
    for (const key of Object.keys(raw)) assert.ok(key in api, `${where}: «${key}» is not a list filter`);
};

test('playlists: unique slugs, both languages, real list filters', () => {
    assert.ok(playlists.length >= 4);
    assert.equal(new Set(playlists.map((p) => p.slug)).size, playlists.length);
    for (const p of playlists) {
        both(p.title, p.slug);
        both(p.story, p.slug);
        acceptsAll(p.query, p.slug);
    }
});

test('articles: unique slugs, both languages, real list filters, no typed prices', () => {
    assert.ok(articles.length >= 6);
    assert.equal(new Set(articles.map((a) => a.slug)).size, articles.length);
    for (const a of articles) {
        both(a.title, a.slug);
        both(a.excerpt, a.slug);
        assert.ok(Number.isInteger(a.minutes) && a.minutes > 0, `${a.slug}: minutes`);
        assert.ok(a.body.length >= 3, `${a.slug}: body`);
        for (const [i, block] of a.body.entries()) {
            if (block.kind === 'list') block.items.forEach((item, j) => both(item, `${a.slug}#${i}.${j}`));
            else both(block.text, `${a.slug}#${i}`);
        }
        if (a.products) acceptsAll(a.products, a.slug);
        assert.doesNotMatch(JSON.stringify(a), /د\.أ|JOD|دينار/, `${a.slug}: a typed price`);
    }
});
