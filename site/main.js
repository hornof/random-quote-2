import { QUOTES } from './quotes.js';
import { pickIndex } from './pick.js';

const quote = QUOTES[pickIndex(QUOTES.length, Math.random())];
document.querySelector('[data-testid="quote-text"]').textContent = quote.text;
document.querySelector('[data-testid="quote-author"]').textContent = quote.author;
