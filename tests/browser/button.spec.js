// R2, the "Another quote" button, and R4, readable at 375 x 667 px, button part (TDD, "Test plan").
import { test, expect } from '@playwright/test';
import { QUOTES } from '../../site/quotes.js';

const N = QUOTES.length;
const TEXTS = QUOTES.map((q) => q.text);

// Replace Math.random with a queue of chosen values, before the page loads. The first value picks
// the quote on load; each later one is used by one press. An empty queue throws, so a page that
// calls Math.random more often than the test expects fails loudly.
async function loadWithQueue(page, values) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.addInitScript((vals) => {
    const queue = [...vals];
    Math.random = () => {
      if (queue.length === 0) throw new Error('Math.random queue is empty');
      return queue.shift();
    };
  }, values);
  const response = await page.goto('/');
  expect(response.status()).toBe(200);
  await expect(page.getByTestId('quote-text')).not.toBeEmpty();
  await page.evaluate(() => document.fonts.ready);
  return errors;
}

const shown = (page) =>
  page.evaluate(() => ({
    text: document.querySelector('[data-testid="quote-text"]').textContent,
    author: document.querySelector('[data-testid="quote-author"]').textContent,
  }));

test('the button is a real button labeled "Another quote", below the author', async ({ page }) => {
  await loadWithQueue(page, [0.5]);
  const button = page.getByRole('button', { name: 'Another quote' });
  await expect(button).toBeVisible();
  await expect(button).toHaveText('Another quote');
  await expect(page.getByRole('button')).toHaveCount(1);
  const aBox = await page.getByTestId('quote-author').boundingBox();
  const bBox = await button.boundingBox();
  expect(bBox.y).toBeGreaterThanOrEqual(aBox.y + aBox.height);
});

test('R2: a press with a chosen random value shows the matching other quote, with its author', async ({ page }) => {
  // Independent oracle: list the 19 other quotes in order, with the current one taken out; the value
  // (j + 0.5) / 19 must show the j-th of them. The test walks a chain of 60 presses in one page, so
  // every j comes up several times, from many different current quotes.
  const others = (cur) => [...Array(N).keys()].filter((i) => i !== cur);
  const start = 7;
  const js = Array.from({ length: 60 }, (_, k) => (k * 7) % (N - 1));
  const values = [(start + 0.5) / N, ...js.map((j) => (j + 0.5) / (N - 1))];
  const errors = await loadWithQueue(page, values);
  let cur = start;
  expect(await shown(page)).toEqual({ text: QUOTES[cur].text, author: QUOTES[cur].author });
  const button = page.getByRole('button', { name: 'Another quote' });
  const startsSeen = new Set();
  for (const j of js) {
    startsSeen.add(cur);
    await button.click();
    const next = others(cur)[j];
    expect(await shown(page), `from ${cur} with j=${j}`).toEqual({ text: QUOTES[next].text, author: QUOTES[next].author });
    cur = next;
  }
  expect(errors).toEqual([]);
  // The chain should have pressed from most quotes, so the oracle was checked against many currents.
  expect(startsSeen.size).toBeGreaterThanOrEqual(15);
});

test('R2: 1,000 presses with the real Math.random: no quote twice in a row, and all 20 appear', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/');
  await expect(page.getByTestId('quote-text')).not.toBeEmpty();
  const seq = await page.evaluate(() => {
    const button = document.querySelector('button');
    const quote = document.querySelector('[data-testid="quote-text"]');
    const out = [quote.textContent];
    for (let k = 0; k < 1000; k++) {
      button.click();
      out.push(quote.textContent);
    }
    return out;
  });
  expect(seq).toHaveLength(1001);
  for (let k = 1; k < seq.length; k++) {
    expect(seq[k], `press ${k}`).not.toBe(seq[k - 1]);
  }
  for (const t of seq) expect(TEXTS).toContain(t);
  expect(new Set(seq).size).toBe(N);
  expect(errors).toEqual([]);
});

test('R2: the keyboard works too: Tab to the button, then Enter and Space each show another quote', async ({ page }) => {
  // Load on quote 0; Enter with value 0.5 / 19 shows quote 1, then Space with value 0.5 / 19 shows quote 0.
  await loadWithQueue(page, [0.5 / N, 0.5 / (N - 1), 0.5 / (N - 1)]);
  expect((await shown(page)).text).toBe(QUOTES[0].text);
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Another quote' })).toBeFocused();
  await page.keyboard.press('Enter');
  expect((await shown(page)).text).toBe(QUOTES[1].text);
  await page.keyboard.press('Space');
  expect((await shown(page)).text).toBe(QUOTES[0].text);
});

test('no button shows when quotes.js fails to load', async ({ page }) => {
  await page.route('**/quotes.js', (route) => route.fulfill({ status: 404, body: 'not found' }));
  await page.goto('/');
  await page.waitForTimeout(500);
  await expect(page.getByRole('button', { name: 'Another quote' })).toBeHidden();
});

test('with a mouse, hovering the button still darkens it', async ({ page }) => {
  await loadWithQueue(page, [0.5]);
  const button = page.getByRole('button', { name: 'Another quote' });
  const bg = () => button.evaluate((el) => getComputedStyle(el).backgroundColor);
  expect(await bg()).toBe('rgb(15, 111, 106)');
  await button.hover();
  expect(await bg()).toBe('rgb(10, 79, 75)');
});

test.describe('on a touch phone', () => {
  test.use({ hasTouch: true, isMobile: true });

  // Phones apply :hover on tap and keep it, so a hover colour would stick after a press.
  test('the button keeps its teal after a tap (no sticky hover colour)', async ({ page }) => {
    await loadWithQueue(page, [0.5 / N, 0.5 / (N - 1)]);
    const button = page.getByRole('button', { name: 'Another quote' });
    const bg = () => button.evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(await bg()).toBe('rgb(15, 111, 106)');
    await button.tap();
    expect((await shown(page)).text).toBe(QUOTES[1].text);
    expect(await bg()).toBe('rgb(15, 111, 106)');
  });
});

for (let i = 0; i < N; i++) {
  test(`R4: with quote ${i} (${QUOTES[i].author}) at 375 x 667 px, the button is at least 44 px tall and on screen`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await loadWithQueue(page, [(i + 0.5) / N]);
    expect((await shown(page)).text).toBe(QUOTES[i].text);
    const m = await page.evaluate(() => ({
      innerWidth: window.innerWidth,
      innerHeight: window.innerHeight,
      scrollWidth: document.documentElement.scrollWidth,
      scrollHeight: document.documentElement.scrollHeight,
    }));
    expect(m.innerWidth).toBe(375);
    expect(m.innerHeight).toBe(667);
    expect(m.scrollWidth).toBeLessThanOrEqual(375);
    expect(m.scrollHeight).toBeLessThanOrEqual(667);
    const box = await page.getByRole('button', { name: 'Another quote' }).boundingBox();
    expect(box.height).toBeGreaterThanOrEqual(44);
    expect(box.y).toBeGreaterThanOrEqual(0);
    expect(box.y + box.height).toBeLessThanOrEqual(667);
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(375);
    const qBox = await page.getByTestId('quote-text').boundingBox();
    expect(qBox.y).toBeGreaterThanOrEqual(0);
  });
}
