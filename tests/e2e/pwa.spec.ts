import { readFileSync, writeFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

test('manifest has the requested icon and native display settings', async ({ request }) => {
  const manifest = await (await request.get('/manifest.it.webmanifest')).json();
  expect(manifest.icons).toEqual([
    { sizes: 'any', src: 'icons/icon.svg', type: 'image/svg+xml', purpose: 'any maskable' },
  ]);
  expect(manifest.display).toBe('standalone');
  expect(manifest.start_url).toBe('/it/');
  expect(manifest.name).toBe('Atlante della Bici');
  expect((await request.get('/icons/icon.svg')).ok()).toBe(true);
  for (const s of manifest.screenshots) expect((await request.get(`/${s.src}`)).ok()).toBe(true);
});

test('pages link only the requested icons, from any depth', async ({ page, request }) => {
  await page.goto('/en/parts/chain/');
  const icons = page.locator('link[rel~="icon"], link[rel="apple-touch-icon"], link[rel="shortcut icon"]');
  await expect(icons).toHaveCount(1);
  expect((await request.get('/icons/icon.svg')).ok()).toBe(true);
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute('type', 'image/svg+xml');
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute('sizes', 'any');
});

/** Waits until this language's pages have been saved for offline use. */
const languageSaved = (page: Page, lang: string) =>
  expect.poll(() => page.evaluate((l) => caches.match(`/${l}/`).then(Boolean), lang), { timeout: 30_000 }).toBe(true);

test('your language works offline after one visit, and other languages after switching', async ({ page, context }) => {
  await page.goto('/en/');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.waitForFunction(() => navigator.serviceWorker.controller);
  await languageSaved(page, 'en');

  // Only this language was saved, not all of them.
  expect(await page.evaluate(() => caches.match('/de/').then(Boolean))).toBe(false);
  await page.locator('.lang-toggle').hover();
  await page.locator('.lang-menu').getByRole('link', { name: 'Italiano' }).click();
  await languageSaved(page, 'it');
  await context.setOffline(true);

  // Pages never visited before, with a query string.
  await page.goto('/it/road/drivetrain/exploded/?part=chain');
  await expect(page.getByRole('heading', { name: 'Catena', exact: true })).toBeVisible();
  await expect(page.locator('[data-toast]')).toContainText('offline');

  await page.goto('/en/parts/rear-derailleur/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Rear derailleur');
  const fontLoaded = await page.evaluate(async () => {
    await document.fonts.ready;
    return document.fonts.check('16px "Archivo Variable"');
  });
  expect(fontLoaded).toBe(true);

  await page.goto('/en/not-a-page/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('This page has lost a wheel');
});

test('a new version is offered, and accepting it reloads the page', async ({ page }) => {
  await page.goto('/en/');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.waitForFunction(() => navigator.serviceWorker.controller);

  // Change the worker on disk, as a new deployment would, and always restore it in finally.
  const original = readFileSync('dist/sw.js', 'utf8');
  try {
    writeFileSync('dist/sw.js', `${original}\n// next version`);
    await page.evaluate(async () => {
      const registration = await navigator.serviceWorker.getRegistration();
      await registration!.update();
    });

    const update = page.getByRole('button', { name: 'Update' });
    await expect(update).toBeVisible({ timeout: 15_000 });
    const reloaded = page.waitForEvent('load');
    await update.click();
    await reloaded;
    await expect(page.locator('[data-toast]')).toBeEmpty();
  } finally {
    writeFileSync('dist/sw.js', original);
  }
});

test('part pages list each other language on its own line', async ({ page }) => {
  await page.goto('/de/parts/chain/');
  const links = page.locator('.names .other-names').last().locator('a');
  await expect(links).toHaveCount(4);
  const boxes = await Promise.all([0, 1, 2, 3].map((i) => links.nth(i).boundingBox()));
  for (let i = 1; i < boxes.length; i++) expect(boxes[i]!.y).toBeGreaterThan(boxes[i - 1]!.y);
});
