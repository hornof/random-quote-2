// R3, the quotes file (TDD, "Test plan"): 20 entries, no two texts the same, no empty field,
// every source on wikiquote.org, every text 25 words or fewer.
// The wording, author, Misattributed/Disputed and death-year checks are the card 1 review's, by hand.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { QUOTES } from '../../site/quotes.js';

const words = (s) => s.trim().split(/\s+/).filter(Boolean).length;

test('QUOTES has exactly 20 entries', () => {
  assert.ok(Array.isArray(QUOTES));
  assert.equal(QUOTES.length, 20);
});

test('every entry has a non-empty text, author and source, and nothing else', () => {
  for (const [i, q] of QUOTES.entries()) {
    assert.deepEqual(Object.keys(q).sort(), ['author', 'source', 'text'], `entry ${i} fields`);
    for (const field of ['text', 'author', 'source']) {
      assert.equal(typeof q[field], 'string', `entry ${i} ${field} is a string`);
      assert.ok(q[field].trim().length > 0, `entry ${i} ${field} is not empty`);
    }
  }
});

test('no two texts are the same (ignoring case, spacing and punctuation)', () => {
  const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const seen = new Map();
  for (const [i, q] of QUOTES.entries()) {
    const key = norm(q.text);
    assert.ok(!seen.has(key), `entry ${i} repeats entry ${seen.get(key)}`);
    seen.set(key, i);
  }
});

test('every source is an https link on wikiquote.org', () => {
  for (const [i, q] of QUOTES.entries()) {
    const url = new URL(q.source);
    assert.equal(url.protocol, 'https:', `entry ${i} protocol`);
    assert.ok(
      url.hostname === 'wikiquote.org' || url.hostname.endsWith('.wikiquote.org'),
      `entry ${i} host ${url.hostname}`,
    );
  }
});

test('every text is 25 words or fewer', () => {
  for (const [i, q] of QUOTES.entries()) {
    assert.ok(words(q.text) <= 25, `entry ${i} has ${words(q.text)} words`);
  }
});

test('the word counter counts what a reader would count', () => {
  assert.equal(words('one'), 1);
  assert.equal(words('  one two\nthree  '), 3);
  assert.equal(words("'Tis better to have loved and lost"), 7);
});
