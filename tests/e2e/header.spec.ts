import { expect, test, type Page } from '@playwright/test';
import { locales } from '../../src/i18n/locales';

test('there is no install button', async ({ page }) => {
  await page.goto('/en/');
  await expect(page.getByRole('button', { name: /install/i })).toHaveCount(0);
});

test('the language menu opens on hover, keeps the current page and closes', async ({ page }) => {
  await page.goto('/en/tools/chain-whip/');
  const toggle = page.locator('.lang-toggle');
  const link = page.locator('.lang-menu').getByRole('link', { name: 'Italiano' });
  await expect(link).toBeHidden();
  await toggle.hover();
  await expect(link).toBeVisible();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await expect(link).toBeHidden();
  await page.locator('h1').hover();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await toggle.hover();
  await link.click();
  await expect(page).toHaveURL(/\/it\/tools\/chain-whip\/$/);
});

test('the language menu opens when tabbing, and its links can be reached', async ({ page }) => {
  await page.goto('/en/');
  await page.locator('[data-theme-switch] button').last().focus();
  await page.keyboard.press('Tab');
  await expect(page.locator('.lang-toggle')).toBeFocused();
  const links = page.locator('.lang-menu a');
  await expect(links.first()).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(links.first()).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(links.first()).toBeHidden();
  await expect(page.locator('.lang-toggle')).toBeFocused();
});

test.describe('language menu on a touch screen', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });

  test('a tap opens it, and tapping elsewhere closes it', async ({ page }) => {
    await page.goto('/en/');
    const link = page.locator('.lang-menu').getByRole('link', { name: 'Italiano' });
    await page.locator('.lang-toggle').tap();
    await expect(link).toBeVisible();
    await page.locator('h1').tap();
    await expect(link).toBeHidden();
  });
});

test('the header stays on one row where it fits, and inside a phone screen', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/it/');
  const brand = (await page.locator('.brand').boundingBox())!;
  const menu = (await page.locator('.site-menu').boundingBox())!;
  const controls = (await page.locator('.site-controls').boundingBox())!;
  expect(Math.abs(menu.y + menu.height / 2 - (brand.y + brand.height / 2))).toBeLessThan(8);
  expect(Math.abs(controls.y + controls.height / 2 - (brand.y + brand.height / 2))).toBeLessThan(8);

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/it/');
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
  const phoneControls = (await page.locator('.site-controls').boundingBox())!;
  expect(phoneControls.width).toBeLessThan(200);
});

for (const lang of locales) {
  for (const width of [320, 390, 768, 1024, 1280, 1920]) {
    test(`footer has no stray short last line: ${lang} at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(`/${lang}/`);
      const lines = await page.locator('.site-footer p').evaluate((p) => {
        const range = document.createRange();
        range.selectNodeContents(p);
        const byRow = new Map<number, number>();
        for (const r of range.getClientRects())
          byRow.set(Math.round(r.top), (byRow.get(Math.round(r.top)) ?? 0) + r.width);
        return [...byRow.values()];
      });
      if (lines.length > 1) expect(lines.at(-1)!).toBeGreaterThan(Math.max(...lines) * 0.5);
    });
  }
}

const themeButtons = '[data-theme-switch] button';
const widths = (page: Page) =>
  page.locator(themeButtons).evaluateAll((all) => all.map((b) => Math.round(b.getBoundingClientRect().width)));
const expanded = [32, 32, 32];

test('the theme switcher is ordered light, system, dark, and shows only the current theme', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/en/');
  const values = await page
    .locator(themeButtons)
    .evaluateAll((all) => all.map((b) => (b as HTMLElement).dataset.themeValue));
  expect(values).toEqual(['light', 'system', 'dark']);
  expect(await widths(page)).toEqual([0, 32, 0]);
});

test('hovering expands the theme switcher, and leaving collapses it even after a click', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/en/');
  await page.locator('[data-theme-switch]').hover();
  expect(await widths(page)).toEqual(expanded);
  await page.getByRole('button', { name: 'Light' }).click();
  await page.locator('h1').hover();
  expect(await widths(page)).toEqual([32, 0, 0]);
});

test('a keyboard can reach every theme', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/en/');
  await page.locator('[data-search-open]').focus();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Light' })).toBeFocused();
  expect(await widths(page)).toEqual(expanded);
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Dark' })).toHaveAttribute('aria-pressed', 'true');
});

test.describe('on a touch screen', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });

  test('a tap opens the theme switcher, and choosing a theme or tapping away closes it', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/en/');
    expect(await widths(page)).toEqual([0, 32, 0]);
    await page.getByRole('button', { name: 'System' }).tap();
    expect(await widths(page)).toEqual(expanded);
    await expect(page.getByRole('button', { name: 'System' })).toHaveAttribute('aria-pressed', 'true');
    await page.locator('h1').tap();
    expect(await widths(page)).toEqual([0, 32, 0]);
    await page.getByRole('button', { name: 'System' }).tap();
    await page.getByRole('button', { name: 'Dark' }).tap();
    expect(await widths(page)).toEqual([0, 0, 32]);
    await expect(page.getByRole('button', { name: 'Dark' })).toHaveAttribute('aria-pressed', 'true');
  });
});
