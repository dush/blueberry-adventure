// The book talk: its questions are true to the book, and its scoring is fair.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const store = {}; globalThis.localStorage = { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v; } };
const { TALKS, Talk, best, record } = await import('../src/story/book-talk.js');

const flat = s => s.replace(/_/g, '').replace(/\s+/g, ' ');
const numerals = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI'];
const book = readFileSync('docs/book.txt', 'utf8').replace(/\r/g, '');
const chapter = n => { const a = book.lastIndexOf(`\nCHAPTER ${numerals[n]}.\n`), b = book.lastIndexOf(`\nCHAPTER ${numerals[n + 1]}.\n`); assert.ok(a > 0 && b > a); return flat(book.slice(a, b)); };

test('every quote stands word for word in the chapter it names', () => {
  for (const t of Object.values(TALKS)) for (const q of t.questions) { assert.ok(t.chapters.includes(q.ch), q.id); assert.ok(chapter(q.ch).includes(q.quote), `${q.id}: ${q.quote}`); }
});

test('each talk has three event and two theme questions, two of them not answered by the game', () => {
  for (const t of Object.values(TALKS)) {
    const n = f => t.questions.filter(f).length; assert.equal(n(q => q.kind === 'event'), 3); assert.equal(n(q => q.kind === 'theme'), 2); assert.ok(n(q => q.only) >= 2); assert.ok(t.last);
    for (const q of t.questions) { assert.equal(new Set(q.answers).size, 3, q.id); assert.ok(q.yes && q.ask); }
    assert.ok(n(q => q.answers[0].length > Math.max(q.answers[1].length, q.answers[2].length)) < t.questions.length, 'the longest answer is always right');
  }
});

test('only first tries count, and nothing moves on until the answer is right', () => {
  for (const id in TALKS) for (const miss of [0, 1, 2]) {
    const k = new Talk(id), len = k.t.questions.length;
    for (let i = 0; i < len; i++) {
      const [good, ...bad] = k.q.answers; assert.deepEqual([...k.answers].sort(), [...k.q.answers].sort());
      for (const b of bad.slice(0, miss)) { assert.equal(k.answer(b), false); k.next(); assert.equal(k.n, i); }
      assert.equal(k.answer(good), true); k.answer(good); k.next();
    }
    assert.equal(k.q, undefined); assert.equal(k.score, miss ? 0 : len);
  }
});

test('answers are dealt in a different order, and the right one is not always in the same place', () => {
  const at = new Set(); for (let i = 0; i < 60; i++) { const k = new Talk('cabin'); at.add(k.answers.indexOf(k.q.answers[0])); } assert.deepEqual([...at].sort(), [0, 1, 2]);
});

test('the best result is kept, apart from the save', () => {
  assert.deepEqual(best(), {}); record('cabin', 3); record('cabin', 1); record('island', 0); assert.deepEqual(best(), { cabin: 3, island: 0 }); assert.deepEqual(Object.keys(store), ['huck-book']);
  store['huck-book'] = 'broken'; assert.deepEqual(best(), {});
});
