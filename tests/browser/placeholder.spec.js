// Setup card: proves the browser-test job runs. Card 1 replaces the placeholder page and adds the real browser tests.
import { test, expect } from '@playwright/test';

test('the page loads, shows its heading and fits a 375 px screen', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const response = await page.goto('/');
  expect(response.status()).toBe(200);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('random-quote-2');
  const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(scrollWidth).toBeLessThanOrEqual(375);
  expect(errors).toEqual([]);
});
