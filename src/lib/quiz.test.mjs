import test from 'node:test';
import assert from 'node:assert/strict';

import { quizQuery, encodeAnswers, decodeAnswers, isComplete } from './quiz.ts';
import { questions } from '../content/quiz.ts';

const full = { for: 'men', season: 'winter', occasion: 'evening', families: ['oud', 'amber'], strength: 'strong', budget: '25' };

test('a full answer set becomes the list params', () => {
    const { primary } = quizQuery(full);
    assert.deepEqual(primary, {
        gender: 'men',
        season: 'winter',
        occasion: 'evening',
        family: 'oud,amber',
        concentration: 'edp,parfum,extrait',
        maxPrice: '25',
    });
});

test('the budget is a max price, and «any» sets none', () => {
    assert.equal(quizQuery({ budget: '15' }).primary.maxPrice, '15');
    assert.equal(quizQuery({ budget: '40' }).primary.maxPrice, '40');
    assert.equal(quizQuery({ budget: 'any' }).primary.maxPrice, undefined);
});

test('«any» for whom, season or occasion adds no filter', () => {
    const { primary } = quizQuery({ ...full, for: 'any', season: 'any', occasion: 'any', strength: 'any' });
    assert.deepEqual(primary, { family: 'oud,amber', maxPrice: '25' });
});

test('the fallback keeps who, families and budget, and drops season, occasion and strength', () => {
    assert.deepEqual(quizQuery(full).fallback, { gender: 'men', family: 'oud,amber', maxPrice: '25' });
});

test('the broad level keeps only who and the budget, for a shop whose perfumes have no families yet', () => {
    assert.deepEqual(quizQuery(full).broad, { gender: 'men', maxPrice: '25' });
});

test('an empty answer gives no filters', () => {
    assert.deepEqual(quizQuery({}), { primary: {}, fallback: {}, broad: {} });
});

test('answers survive the URL, and unknown values are dropped', () => {
    const encoded = encodeAnswers(full);
    const back = decodeAnswers(new URLSearchParams({ a: encoded }).get('a'));
    assert.deepEqual(back, full);
    assert.deepEqual(decodeAnswers('for-robots_season-winter_families-oud.nope_budget-999'), { season: 'winter', families: ['oud'] });
    assert.deepEqual(decodeAnswers(null), {});
});

test('complete only when every question is answered', () => {
    assert.equal(isComplete(full), true);
    assert.equal(isComplete({ ...full, families: [] }), false);
    assert.equal(isComplete({ for: 'men' }), false);
    assert.equal(questions.length, 6);
});
