import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

// Bare: render-led site. One building (BR), apartments on floors 2–5, no 3D model.
const doc = JSON.parse(readFileSync(new URL('../../public/data/apartments.json', import.meta.url), 'utf8'));
const freeOn = (floor) => doc.apartments.filter((a) => a.floor === floor && a.status === 'available').length;
const isPhone = (info) => info.project.use.viewport.width <= 768;

async function openRender(page, query = '') {
  await page.route('https://crm.biograpi.ge/**', (route) => route.abort());
  await page.goto(`/${query}`);
  await page.locator('.is-neutral[data-floor]').first().waitFor({ state: 'attached' });
}

// A point inside the floor's painted outline (the outline is curved, so not the box centre).
async function floorPoint(page, floor) {
  return page.locator(`.is-neutral[data-floor="${floor}"]`).evaluate((el) => {
    const svg = el.ownerSVGElement;
    const box = el.getBBox();
    const m = el.getScreenCTM();
    for (let fx = 0.2; fx <= 0.8; fx += 0.05) {
      for (let fy = 0.1; fy <= 0.9; fy += 0.1) {
        const p = svg.createSVGPoint();
        p.x = box.x + box.width * fx; p.y = box.y + box.height * fy;
        if (!el.isPointInFill(p)) continue;
        const s = p.matrixTransform(m);
        const hit = document.elementsFromPoint(s.x, s.y);
        if (hit.some((h) => h.dataset?.floor === String(el.dataset.floor))) return { x: s.x, y: s.y };
      }
    }
    return null;
  });
}

test('commit marker is present', async ({ page }) => {
  await page.goto('/?view=render');
  await expect(page.locator('meta[name="bare-commit"]')).toHaveAttribute('content', /.+/);
});

test('the landing opens the render with 4 neutral floor outlines and no roof shortcut', async ({ page }) => {
  await openRender(page);
  await expect(page).toHaveURL(/mode=render/);
  const fills = await page.locator('.is-neutral[data-floor]').evaluateAll((els) => els.map((e) => [e.dataset.floor, e.getAttribute('fill')]));
  expect(fills.map((f) => Number(f[0])).sort((a, b) => a - b)).toEqual(Array.from({ length: 4 }, (_, i) => i + 2));
  expect(new Set(fills.map((f) => f[1]))).toEqual(new Set(['transparent']));
  await expect(page.locator('.tower-roof')).toHaveCount(0);
});

test('desktop: hovering a floor names it and counts the free apartments', async ({ page }, info) => {
  test.skip(isPhone(info), 'hover is a pointer feature');
  await openRender(page);
  for (const floor of [5, 3, 2]) {
    const pt = await floorPoint(page, floor);
    expect(pt, `floor ${floor} is reachable`).not.toBeNull();
    await page.mouse.move(pt.x, pt.y);
    await expect(page.locator('#render-tip')).toHaveText(`სართული ${floor} · ${freeOn(floor)} თავისუფალი`);
    await expect(page.locator(`.is-hot[data-floor="${floor}"]`)).toHaveCount(1);
  }
});

test('a floor tap opens that floor with its free apartments', async ({ page }) => {
  await openRender(page);
  const pt = await floorPoint(page, 3);
  expect(pt).not.toBeNull();
  await page.mouse.click(pt.x, pt.y);
  if (!/view=floor/.test(page.url())) {
    // Phones frame a range on the first tap; the second tap opens the floor.
    const again = await floorPoint(page, 3);
    await page.mouse.click(again.x, again.y);
  }
  await expect(page).toHaveURL(/view=floor.*floor=3/);
  const rows = page.locator('button:has-text("$")');
  await expect(rows).toHaveCount(freeOn(3));
});

test('available apartments show a price and a request button; sold ones do not', async ({ page }) => {
  const free = doc.apartments.find((a) => a.status === 'available');
  const sold = doc.apartments.find((a) => a.status === 'sold');
  await openRender(page, `?view=floor&tower=BR&block=BR&floor=${free.floor}&apt=${free.id}&mode=render`);
  const card = page.locator('[data-lead]').first();
  await expect(card).toBeVisible();
  await expect(page.locator('body')).toContainText(`$${free.price_usd.toLocaleString('en-US')}`);
  await page.goto(`/?view=floor&tower=BR&block=BR&floor=${sold.floor}&apt=${sold.id}&mode=render`);
  await page.locator('.is-neutral[data-floor]').first().waitFor({ state: 'attached' });
  await expect(page.locator('[data-lead]')).toHaveCount(0);
});

test('the request form loads the Bare Bitrix form for the language', async ({ page }) => {
  const free = doc.apartments.find((a) => a.status === 'available');
  for (const [lang, loader] of [['ka', 'loader_20_38g0qy'], ['en', 'loader_21_skrl6b']]) {
    const seen = [];
    await page.route('https://crm.biograpi.ge/**', (route) => { seen.push(route.request().url()); route.abort(); });
    await page.goto(`/?view=floor&tower=BR&block=BR&floor=${free.floor}&apt=${free.id}&mode=render&lang=${lang}`);
    await page.locator('[data-lead]').first().click();
    await expect.poll(() => seen.join(' ')).toContain(loader);
    expect(seen.join(' ')).not.toMatch(/loader_(8|9|18|19)_/);
    await page.unrouteAll({ behavior: 'ignoreErrors' });
  }
});

test('whatsapp and call links name Bare', async ({ page }) => {
  await openRender(page);
  await page.locator('#call-fab-btn').click();
  const wa = await page.locator('#call-fab-wa').getAttribute('href');
  expect(decodeURIComponent(wa)).toContain('[BARE-3D]');
  await expect(page.locator('#call-fab-tel')).toHaveAttribute('href', 'tel:+995322500505');
});

test('the 3D view toggle is hidden and the 360 tour opens', async ({ page }) => {
  await openRender(page);
  const toggle = page.locator('#view-toggle');
  if (await toggle.count()) await expect(toggle).toBeHidden();
  await page.locator('#tour-cam').click();
  await expect.poll(() => page.evaluate(() => performance.getEntriesByType('resource').some((r) => /pano\/bare1\//.test(r.name)))).toBe(true);
});
