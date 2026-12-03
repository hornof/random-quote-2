import { QUOTES } from './quotes.js';
import { pickIndex, pickOther } from './pick.js';

const textEl = document.querySelector('[data-testid="quote-text"]');
const authorEl = document.querySelector('[data-testid="quote-author"]');
const button = document.querySelector('[data-testid="another-quote"]');

let current = pickIndex(QUOTES.length, Math.random());

function show(i) {
  textEl.textContent = QUOTES[i].text;
  authorEl.textContent = QUOTES[i].author;
}

show(current);

button.addEventListener('click', () => {
  current = pickOther(QUOTES.length, current, Math.random());
  show(current);
});
// The button stays hidden until a quote shows, so it never shows on a page with no quote.
button.hidden = false;
