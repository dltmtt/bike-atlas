import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

const toolCount = JSON.parse(readFileSync('src/data/tools.json', 'utf8')).length;

test('the gallery shows every tool with a drawing, and links to its page', async ({ page }) => {
  await page.goto('/en/tools/');
  await expect(page.locator('.tool-card')).toHaveCount(toolCount);
  await expect(page.locator('.tool-card .tool-svg')).toHaveCount(toolCount);
  await page.locator('[data-tool="chain-whip"]').click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Chain whip');
  await expect(page.getByRole('link', { name: 'Cassette', exact: true })).toBeVisible();
  await expect(page.locator('.plate-svg .lit .item, .plate-svg .lit g').first()).toBeAttached();
});

test('parts and tools link to each other', async ({ page }) => {
  await page.goto('/it/parts/chain/');
  await page.getByRole('link', { name: 'Smagliacatena' }).click();
  await expect(page).toHaveURL(/\/it\/tools\/chain-tool\/$/);
  await page.getByRole('link', { name: 'Catena', exact: true }).click();
  await expect(page).toHaveURL(/\/it\/parts\/chain\/$/);
});

test('the part panel lists tools', async ({ page }) => {
  await page.goto('/en/?part=cassette');
  await expect(page.locator('.panel-block', { hasText: 'Tools you may need' }).locator('a')).toHaveCount(3);
  await expect(page.locator('.panel').getByRole('link', { name: 'Chain whip' })).toBeVisible();
});

test('a tool for every job says so, instead of showing a diagram', async ({ page }) => {
  await page.goto('/en/tools/bike-stand/');
  await expect(page.getByText('Useful for every job')).toBeVisible();
  await expect(page.locator('.plate-svg')).toHaveCount(0);
});
