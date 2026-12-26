import { expect, test } from '@playwright/test';

test('a missing page gets a real 404, with the lost wheel and ways back', async ({ page }) => {
  const response = await page.goto('/en/no-such-page/');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('This page has lost a wheel');
  await expect(page.locator('.lost-wheel')).toBeVisible();
  await expect(page).toHaveURL(/\/en\/no-such-page\/$/);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  await page.getByRole('link', { name: 'Back to the bike' }).click();
  await expect(page).toHaveURL(/\/en\/$/);
});

for (const [lang, title] of [
  ['it', 'Questa pagina ha perso una ruota'],
  ['fr', 'Cette page a perdu une roue'],
  ['de', 'Dieser Seite fehlt ein Rad'],
  ['es', 'Esta página ha perdido una rueda'],
] as const) {
  test(`a missing page under /${lang}/ appears in that language`, async ({ page }) => {
    await page.goto(`/${lang}/no-such-page/`);
    await expect(page).toHaveURL(new RegExp(`/${lang}/not-found/$`));
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
    await expect(page.locator('html')).toHaveAttribute('lang', lang);
  });
}

test('a missing page with no language uses the browser language', async ({ browser }) => {
  const context = await browser.newContext({ locale: 'de-DE' });
  const page = await context.newPage();
  await page.goto('/no-such-page/');
  await expect(page).toHaveURL(/\/de\/not-found\/$/);
  await context.close();
});

test('the search button on the page opens search, and language links keep you on this page', async ({ page }) => {
  await page.goto('/it/not-found/');
  await page.locator('.not-found-actions').getByRole('button', { name: 'Cerca' }).click();
  await expect(page.getByRole('searchbox')).toBeFocused();
  await page.keyboard.press('Escape');
  await page.locator('.lang-toggle').hover();
  await page.locator('.lang-menu').getByRole('link', { name: 'Deutsch' }).click();
  await expect(page).toHaveURL(/\/de\/not-found\/$/);
});

test('without JavaScript, it still explains itself in English', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/it/no-such-page/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('This page has lost a wheel');
  await context.close();
});

test('offline, a language that is not saved explains why and does not loop', async ({ page, context }) => {
  await page.goto('/en/');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.waitForFunction(() => navigator.serviceWorker.controller);
  await expect.poll(() => page.evaluate(() => caches.match('/en/').then(Boolean)), { timeout: 30_000 }).toBe(true);
  await context.setOffline(true);
  await page.goto('/fr/parts/chain/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('This page has lost a wheel');
  await expect(page.locator('[data-offline-note]')).toBeVisible();
  await expect(page).toHaveURL(/\/fr\/not-found\/$/);
});

test('addresses work with or without a final slash', async ({ page }) => {
  const missing = await page.goto('/en/no-such-page');
  expect(missing?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('This page has lost a wheel');

  await page.goto('/it/no-such-page');
  await expect(page).toHaveURL(/\/it\/not-found\/$/);

  const real = await page.goto('/en/tools');
  expect(real?.ok()).toBe(true);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Tools, and what they look like');
});
