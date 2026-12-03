// Setup card: proves the unit-test job runs. Card 1 replaces the placeholder page and adds the real unit tests.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const html = await readFile(new URL('../../site/index.html', import.meta.url), 'utf8');

test('site/index.html is a full HTML page with a title', () => {
  assert.match(html, /^<!DOCTYPE html>/i);
  assert.match(html, /<title>[^<]+<\/title>/);
});

test('site/index.html sets a phone-width viewport', () => {
  assert.match(html, /<meta name="viewport" content="width=device-width, initial-scale=1">/);
});
