import test from 'node:test';
import assert from 'node:assert/strict';

import { themeVars, spectrum } from './theme.ts';

test('themeVars: the shop’s colours as CSS variables, with fallbacks', () => {
    const vars = themeVars({ colors: { bg: '#FAF7F2', accent: '#8A6B2F' } });
    assert.equal(vars['--c-bg'], '#FAF7F2');
    assert.equal(vars['--c-accent'], '#8A6B2F');
    assert.equal(vars['--c-ink'], '#1a1714');
    assert.equal(Object.keys(themeVars({})).length, 7);
});

test('themeVars ignores anything that is not a hex colour', () => {
    assert.equal(themeVars({ colors: { bg: 'url(x)' } })['--c-bg'], '#faf7f2');
});

test('spectrum: accord colours weighted by strength, strongest first, valid hex only', () => {
    assert.deepEqual(
        spectrum([
            { color: '#aa0000', strength: 30 },
            { color: '#00aa00', strength: 70 },
            { color: 'red', strength: 50 },
        ]),
        [
            { color: '#00aa00', share: 0.7 },
            { color: '#aa0000', share: 0.3 },
        ],
    );
    assert.deepEqual(spectrum([]), []);
    assert.deepEqual(spectrum(undefined), []);
});
