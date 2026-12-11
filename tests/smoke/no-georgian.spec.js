import { test, expect } from '@playwright/test';
import { georgianInEnRu } from '../lib/en-ru-strings.mjs';

const GEORGIAN = /[\u10A0-\u10FF\u1C90-\u1CBF]/;

test('english and russian copy has no Georgian letters', async ({ page }) => {
  const hits = georgianInEnRu().map((hit) => `${hit.lang} ${hit.path}: ${hit.value}`);
  expect(hits, hits.join('\n')).toEqual([]);

  for (const lang of ['en', 'ru']) {
    await page.goto(`/?view=render&block=BR&mode=render&lang=${lang}`);
    await page.waitForFunction(() => window.__bare);
    await page.locator('.is-neutral[data-floor]').first().waitFor({ state: 'attached' });
    await expect(page.locator('.view-label')).not.toHaveText(GEORGIAN);
    const labels = await page.locator('.is-neutral[data-floor]').evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')));
    expect(labels.join('\n')).not.toMatch(GEORGIAN);
  }
});
