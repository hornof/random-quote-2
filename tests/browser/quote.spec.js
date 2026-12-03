// R1, quote on load, and R4, readable at 375 x 667 px, quote part (TDD, "Test plan").
// Each test replaces Math.random before the page loads, so the test chooses which quote shows.
// The random values are the 20 evenly spaced (i + 0.5) / 20; value i must show QUOTES[i], so across
// the 20 tests each entry is shown exactly once.
import { test, expect } from '@playwright/test';
import { QUOTES } from '../../site/quotes.js';

const N = QUOTES.length;
const valueFor = (i) => (i + 0.5) / N;

async function loadWithRandom(page, r) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.addInitScript((value) => {
    Math.random = () => value;
  }, r);
  const response = await page.goto('/');
  expect(response.status()).toBe(200);
  const quote = page.getByTestId('quote-text');
  const author = page.getByTestId('quote-author');
  await expect(quote).not.toBeEmpty();
  await page.evaluate(() => document.fonts.ready);
  return { quote, author, errors };
}

const textOf = (locator) => locator.evaluate((el) => el.textContent);

// The quote marks and the dash are CSS ::before/::after content. Before the quote arrives (slow
// network) or if quotes.js never loads, they must not show around empty elements.
const marksShown = (page) =>
  page.evaluate(() => {
    const q = document.querySelector('[data-testid="quote-text"]');
    const a = document.querySelector('[data-testid="quote-author"]');
    const c = (el, pseudo) => getComputedStyle(el, pseudo).content;
    return [c(q, '::before'), c(q, '::after'), c(a, '::before')].filter((v) => v !== 'none' && v !== 'normal');
  });

test('no quote marks or dash show while quotes.js is held back, and they appear with the quote', async ({ page }) => {
  let release;
  const held = new Promise((r) => (release = r));
  await page.route('**/quotes.js', async (route) => {
    await held;
    await route.continue();
  });
  // Module scripts hold back DOMContentLoaded, so wait only for the page to arrive and the
  // (still empty) quote element to be parsed.
  await page.goto('/', { waitUntil: 'commit' });
  await page.getByTestId('quote-author').waitFor({ state: 'attached' });
  await page.waitForTimeout(500);
  await expect(page.getByTestId('quote-text')).toBeEmpty();
  expect(await marksShown(page)).toEqual([]);
  release();
  await expect(page.getByTestId('quote-text')).not.toBeEmpty();
  expect(await marksShown(page)).toEqual(['"“"', '"”"', '"— "']);
});

test('no quote marks or dash show when quotes.js fails to load', async ({ page }) => {
  await page.route('**/quotes.js', (route) => route.fulfill({ status: 404, body: 'not found' }));
  await page.goto('/');
  await page.waitForTimeout(500);
  await expect(page.getByTestId('quote-text')).toBeEmpty();
  expect(await marksShown(page)).toEqual([]);
});

for (let i = 0; i < N; i++) {
  const label = `quote ${i} (${QUOTES[i].author})`;

  test(`R1: random ${valueFor(i)} shows ${label}, with its author below it`, async ({ page }) => {
    const { quote, author, errors } = await loadWithRandom(page, valueFor(i));
    expect(await textOf(quote)).toBe(QUOTES[i].text);
    expect(await textOf(author)).toBe(QUOTES[i].author);
    await expect(page.getByTestId('quote-text')).toHaveCount(1);
    await expect(page.getByTestId('quote-author')).toHaveCount(1);
    const qBox = await quote.boundingBox();
    const aBox = await author.boundingBox();
    expect(aBox.y).toBeGreaterThanOrEqual(qBox.y + qBox.height);
    expect(errors).toEqual([]);
  });

  test(`R4: ${label} fits 375 x 667 px: no sideways scroll, text at least 18 px, quote on screen`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    const { quote, author } = await loadWithRandom(page, valueFor(i));
    const m = await quote.evaluate((el) => ({
      scrollWidth: document.documentElement.scrollWidth,
      fontSize: parseFloat(getComputedStyle(el).fontSize),
      innerWidth: window.innerWidth,
      innerHeight: window.innerHeight,
    }));
    expect(m.innerWidth).toBe(375);
    expect(m.innerHeight).toBe(667);
    expect(m.scrollWidth).toBeLessThanOrEqual(375);
    expect(m.fontSize).toBeGreaterThanOrEqual(18);
    for (const box of [await quote.boundingBox(), await author.boundingBox()]) {
      expect(box.y).toBeGreaterThanOrEqual(0);
      expect(box.y + box.height).toBeLessThanOrEqual(667);
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(375);
    }
  });
}
