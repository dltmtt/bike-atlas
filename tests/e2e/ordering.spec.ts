import { expect, test } from '@playwright/test';

test('a part page says what to check before ordering, with a measuring drawing', async ({ page }) => {
  await page.goto('/en/parts/disc-rotor/');
  const box = page.locator('#ordering');
  await expect(box.getByRole('heading', { name: 'Before you order' })).toBeVisible();
  await expect(box.locator('dt').first()).toHaveText('Diameter');
  await expect(box.locator('svg')).toBeVisible();
  await expect(box).toContainText('specifications');
});

test('it is translated, and parts with nothing to measure have no empty drawing', async ({ page }) => {
  await page.goto('/it/parts/rack/');
  const box = page.locator('#ordering');
  await expect(box.getByRole('heading', { name: 'Prima di ordinare' })).toBeVisible();
  await expect(box.locator('svg')).toHaveCount(0);
  await expect(box.locator('dt').first()).toHaveText('Attacchi sul telaio');
});

test('the bike panel links straight to it', async ({ page }) => {
  await page.goto('/en/?part=chain');
  await page.locator('.panel').getByRole('link', { name: 'What to check before ordering' }).click();
  await expect(page).toHaveURL(/\/en\/parts\/chain\/#ordering$/);
  await expect(page.locator('#ordering')).toBeInViewport();
});
