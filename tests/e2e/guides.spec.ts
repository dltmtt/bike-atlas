import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

const guideCount = JSON.parse(readFileSync('src/data/guides.json', 'utf8')).length;

test('the guides page lists all guides, and opens one', async ({ page }) => {
  await page.goto('/en/guides/');
  await expect(page.locator('.tool-card')).toHaveCount(guideCount);
  await page.locator('[data-guide="fix-a-flat"]').click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Fix a flat tire');
});

test('a guide numbers its steps and gives every step a figure', async ({ page }) => {
  await page.goto('/it/guides/replace-brake-pads/');
  const steps = page.locator('.step');
  await expect(steps).toHaveCount(7);
  await expect(page.locator('.step-figure svg')).toHaveCount(7);
  await expect(steps.first()).toContainText('Passaggio 01');
});

test('the video link opens a YouTube search in the right language, in a new tab', async ({ page }) => {
  await page.goto('/it/guides/fix-a-flat/');
  const link = page.getByRole('link', { name: 'Cerca video su YouTube' });
  await expect(link).toHaveAttribute('href', /^https:\/\/www\.youtube\.com\/results\?search_query=come%20riparare/);
  await expect(link).toHaveAttribute('target', '_blank');
});

test('guides link to tools and parts, and those link back', async ({ page }) => {
  await page.goto('/en/guides/replace-cassette/');
  await page.locator('.tool-mini').getByRole('link', { name: 'Chain whip' }).click();
  await expect(page).toHaveURL(/\/en\/tools\/chain-whip\/$/);
  await page.locator('.guide-links').getByRole('link', { name: 'Replace the cassette' }).click();
  await expect(page).toHaveURL(/\/en\/guides\/replace-cassette\/$/);
  await page.getByRole('link', { name: 'Hub', exact: true }).click();
  await expect(page).toHaveURL(/\/en\/parts\/hub\/$/);
  await page.goto('/en/parts/cassette/');
  await expect(page.locator('.guide-links').getByRole('link', { name: 'Replace the cassette' })).toBeVisible();
});

test('the part panel on the bike links to guides', async ({ page }) => {
  await page.goto('/en/?part=inner-tube');
  await expect(page.locator('.panel').getByRole('link', { name: 'Fix a flat tire' })).toBeVisible();
});

test('guides and the guide list work offline', async ({ page, context }) => {
  await page.goto('/en/');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.waitForFunction(() => navigator.serviceWorker.controller);
  await expect.poll(() => page.evaluate(() => caches.match('/en/').then(Boolean)), { timeout: 30_000 }).toBe(true);
  await context.setOffline(true);
  await page.goto('/en/guides/');
  await expect(page.locator('.tool-card')).toHaveCount(guideCount);
  await page.goto('/en/guides/replace-chain/');
  await expect(page.locator('.step')).toHaveCount(7);
});

test('guides list the little things, with the reason for each, and the alcohol tip is in the bar tape steps', async ({
  page,
}) => {
  await page.goto('/en/guides/replace-bar-tape/');
  const alcohol = page.locator('.supply-list a', { hasText: 'Isopropyl alcohol' });
  await expect(alcohol).toContainText('sticky residue');
  await expect(page.locator('.step').nth(1)).toContainText('isopropyl alcohol');
  await alcohol.click();
  await expect(page).toHaveURL(/\/en\/tools\/isopropyl-alcohol\/$/);
  await expect(page.locator('.guide-links').getByRole('link', { name: 'Replace the bar tape' })).toBeVisible();
});

test('guides say which bikes they are for', async ({ page }) => {
  await page.goto('/en/guides/set-suspension-sag/');
  await expect(page.locator('.guide-facts')).toContainText('Mountain bike');
});

test('the bike panel only offers guides for that bike', async ({ page }) => {
  await page.goto('/en/city/?part=handlebar');
  await expect(page.locator('.panel').getByRole('link', { name: 'Replace the bar tape' })).toHaveCount(0);
});
