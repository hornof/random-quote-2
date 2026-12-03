// R1, quote on load (TDD, "Test plan"): pickIndex(n, r) maps a random number in [0, 1) to an index,
// each index equally likely.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pickIndex } from '../../site/pick.js';

const evenly = (n) => Array.from({ length: n }, (_, i) => (i + 0.5) / n);

test('20 evenly spaced values pick each of 20 indexes exactly once, in order', () => {
  assert.deepEqual(evenly(20).map((r) => pickIndex(20, r)), [...Array(20).keys()]);
});

test('every index gets an equal share of [0, 1), for many list sizes', () => {
  // Independent oracle: index i owns [i/n, (i+1)/n). Probe each slice just inside both ends
  // and in the middle; every probe must land on the slice's own index. (Not exactly i / n: in floating
  // point, (1 / 49) * 49 is just under 1, so the exact edge belongs to whichever side rounding picks.)
  for (let n = 1; n <= 50; n++) {
    const counts = new Array(n).fill(0);
    for (let i = 0; i < n; i++) {
      for (const r of [i / n + 1e-9, (i + 0.5) / n, (i + 1) / n - 1e-9]) {
        const got = pickIndex(n, r);
        assert.equal(got, i, `n=${n} r=${r}`);
        counts[got]++;
      }
    }
    assert.ok(counts.every((c) => c === 3), `n=${n} counts ${counts}`);
  }
});

test('the ends of [0, 1) stay in range', () => {
  for (const n of [1, 2, 19, 20, 21]) {
    assert.equal(pickIndex(n, 0), 0);
    const top = pickIndex(n, 1 - Number.EPSILON);
    assert.equal(top, n - 1, `n=${n}`);
  }
});

test('any value in [0, 1) gives a whole number from 0 to n - 1', () => {
  // A fixed-seed generator, so a failure repeats.
  let seed = 12345;
  const next = () => ((seed = (seed * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
  for (let k = 0; k < 10_000; k++) {
    const n = 1 + Math.floor(next() * 40);
    const got = pickIndex(n, next());
    assert.ok(Number.isInteger(got) && got >= 0 && got < n, `n=${n} got=${got}`);
  }
});
