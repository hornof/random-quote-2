// The random picks, as pure functions that take the random number r (0 <= r < 1) as an argument,
// so tests can choose it (TDD, "Stack & architecture").

// Index i gets the slice [i/n, (i+1)/n) of [0, 1), so each of the n quotes is equally likely.
export function pickIndex(n, r) {
  return Math.floor(r * n);
}
