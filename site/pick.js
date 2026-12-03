// The random picks, as pure functions that take the random number r (0 <= r < 1) as an argument,
// so tests can choose it (TDD, "Stack & architecture").

// Index i gets the slice [i/n, (i+1)/n) of [0, 1), so each of the n quotes is equally likely.
export function pickIndex(n, r) {
  return Math.floor(r * n);
}

// Any index but current. The n - 1 others each get an equal slice of [0, 1): pick among n - 1 slots,
// then step over current by adding 1 to every slot at or past it.
export function pickOther(n, current, r) {
  const i = Math.floor(r * (n - 1));
  return i >= current ? i + 1 : i;
}
