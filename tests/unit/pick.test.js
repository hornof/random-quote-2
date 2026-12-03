// R1, quote on load (TDD, "Test plan"): pickIndex(n, r) maps a random number in [0, 1) to an index,
// each index equally likely. R2's pickOther tests are at the bottom.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pickIndex, pickOther } from '../../site/pick.js';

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

// R2, "Another quote" (TDD, "Test plan"): pickOther(n, current, r) never returns current, and each of
// the other n - 1 indexes is equally likely.

test('pickOther: for every current, n - 1 evenly spaced values pick each other index exactly once', () => {
  // Independent oracle: the list of all indexes with current taken out, in order.
  for (let n = 2; n <= 30; n++) {
    for (let current = 0; current < n; current++) {
      const values = Array.from({ length: n - 1 }, (_, i) => (i + 0.5) / (n - 1));
      const got = values.map((r) => pickOther(n, current, r));
      const others = [...Array(n).keys()].filter((i) => i !== current);
      assert.deepEqual(got, others, `n=${n} current=${current}`);
    }
  }
});

test('pickOther: 20 quotes, many evenly spaced values: never current, each other index equally often', () => {
  const n = 20;
  const perSlot = 50;
  const values = Array.from({ length: (n - 1) * perSlot }, (_, i) => (i + 0.5) / ((n - 1) * perSlot));
  for (let current = 0; current < n; current++) {
    const counts = new Array(n).fill(0);
    for (const r of values) counts[pickOther(n, current, r)]++;
    assert.equal(counts[current], 0, `current=${current}`);
    for (let i = 0; i < n; i++) {
      if (i !== current) assert.equal(counts[i], perSlot, `current=${current} i=${i} counts ${counts}`);
    }
  }
});

test('pickOther: the ends of [0, 1) stay in range and skip current', () => {
  for (const n of [2, 3, 19, 20, 21]) {
    for (let current = 0; current < n; current++) {
      const low = pickOther(n, current, 0);
      const high = pickOther(n, current, 1 - Number.EPSILON);
      assert.equal(low, current === 0 ? 1 : 0, `n=${n} current=${current} low`);
      assert.equal(high, current === n - 1 ? n - 2 : n - 1, `n=${n} current=${current} high`);
    }
  }
});

test('pickOther: any value in [0, 1) gives a whole number from 0 to n - 1 that is not current', () => {
  let seed = 54321;
  const next = () => ((seed = (seed * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
  for (let k = 0; k < 10_000; k++) {
    const n = 2 + Math.floor(next() * 40);
    const current = Math.floor(next() * n);
    const got = pickOther(n, current, next());
    assert.ok(Number.isInteger(got) && got >= 0 && got < n && got !== current, `n=${n} current=${current} got=${got}`);
  }
});
