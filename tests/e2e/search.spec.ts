import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { locales } from '../../src/i18n/locales';

const dialog = '[data-search-dialog]';

test('searching in plain words finds the part, with a drawing, and opens it', async ({ page }) => {
  await page.goto('/en/tools/');
  await page.getByRole('button', { name: 'Search' }).click();
  const input = page.getByRole('searchbox');
  await expect(input).toBeFocused();
  await input.fill('little wheels near the chain');
  const first = page.locator('.search-results a').first();
  await expect(first).toContainText('Jockey wheels');
  const width = await first.locator('svg').evaluate((svg) => (svg as SVGSVGElement).getBBox().width);
  expect(width).toBeGreaterThan(0);
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/en\/parts\/jockey-wheels\/$/);
});

test('every result drawing is cropped to something visible', async ({ page }) => {
  await page.goto('/en/');
  await page.getByRole('button', { name: 'Search' }).click();
  for (const query of ['brake pads', 'inner tube', 'frame', 'chain']) {
    await page.getByRole('searchbox').fill(query);
    await expect(page.locator('.search-results a').first()).toBeVisible();
    const boxes = await page.locator('.search-art svg').evaluateAll((all) =>
      all.map((s) => {
        const rect = (s as SVGSVGElement).getBBox();
        return { viewBox: s.getAttribute('viewBox'), w: rect.width, h: rect.height };
      }),
    );
    expect(boxes.length).toBeGreaterThan(0);
    for (const box of boxes) {
      expect(box.viewBox).toBeTruthy();
      expect(box.w).toBeGreaterThan(0);
      expect(box.h).toBeGreaterThan(0);
    }
  }
});

test('it searches in the current language', async ({ page }) => {
  await page.goto('/it/');
  await page.getByRole('button', { name: 'Cerca' }).click();
  await page.getByRole('searchbox').fill('brugola');
  await expect(page.locator('.search-results a').first()).toContainText('Chiavi a brugola');
  await expect(page.locator('[data-search-status]')).toHaveText(/risultat/);
});

test('the keyboard opens, navigates and closes search', async ({ page }) => {
  await page.goto('/en/');
  await expect(page.getByRole('button', { name: 'Search' })).toBeVisible();
  await page.keyboard.press('/');
  const input = page.getByRole('searchbox');
  await expect(input).toBeFocused();
  await input.fill('chain');
  await expect(page.locator('.search-results a').first()).toBeVisible();
  await page.keyboard.press('ArrowDown');
  await expect(page.locator('.search-results a').first()).toBeFocused();
  await page.keyboard.press('ArrowUp');
  await expect(input).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.locator(dialog)).toBeHidden();
  await page.keyboard.press('Control+k');
  await expect(input).toBeFocused();
});

test('typing "/" inside the search box types a slash', async ({ page }) => {
  await page.goto('/en/');
  await page.keyboard.press('/');
  await page.keyboard.type('a/b');
  await expect(page.getByRole('searchbox')).toHaveValue('a/b');
});

test('example queries run a search, and no results are explained', async ({ page }) => {
  await page.goto('/en/');
  await page.getByRole('button', { name: 'Search' }).click();
  await page.getByRole('button', { name: 'spongy brakes' }).click();
  await expect(page.locator('.search-results a').first()).toBeVisible();
  await page.getByRole('searchbox').fill('qwxzv');
  await expect(page.locator('[data-search-status]')).toContainText('Nothing found');
  await expect(page.locator('.search-results a')).toHaveCount(0);
});

test('search works offline, including on first use', async ({ page, context }) => {
  await page.goto('/it/');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.waitForFunction(() => navigator.serviceWorker.controller);
  await expect.poll(() => page.evaluate(() => caches.match('/it/').then(Boolean)), { timeout: 30_000 }).toBe(true);
  await context.setOffline(true);
  await page.goto('/it/tools/');
  await page.getByRole('button', { name: 'Cerca' }).click();
  await page.getByRole('searchbox').fill('rotelline');
  await expect(page.locator('.search-results a').first()).toContainText('Rotelline');
});

test('search opens below the header, darkens the page and leaves it visible', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/en/');
  const header = (await page.locator('.site-header').boundingBox())!;
  await page.getByRole('button', { name: 'Search' }).click();
  const panel = (await page.locator(dialog).boundingBox())!;
  expect(panel.y).toBeGreaterThanOrEqual(header.y + header.height - 1);
  expect(panel.y + panel.height).toBeLessThan(400);
  await expect(page.locator('.site-header')).toBeVisible();
  const backdrop = await page.locator(dialog).evaluate((d) => getComputedStyle(d, '::backdrop').backgroundColor);
  expect(backdrop).toBe('rgba(6, 14, 13, 0.5)');
  // A click outside the panel closes it.
  await page.mouse.click(20, 600);
  await expect(page.locator(dialog)).toBeHidden();
});

test('search has no axe violations, open and with results, in both themes', async ({ page }) => {
  for (const colorScheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await page.goto('/en/');
    await page.getByRole('button', { name: 'Search' }).click();
    let { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag22aa']).analyze();
    expect(violations.map((v) => v.id)).toEqual([]);
    await page.getByRole('searchbox').fill('jockey wheels');
    await expect(page.locator('.search-results a').first()).toBeVisible();
    ({ violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag22aa']).analyze());
    expect(violations.map((v) => v.id)).toEqual([]);
  }
});

test.describe('header', () => {
  test('the menu marks the current section', async ({ page }) => {
    const nav = page.getByRole('navigation', { name: 'Main menu' });
    for (const [path, current] of [
      ['/en/', 'Parts'],
      ['/en/parts/chain/', 'Parts'],
      ['/en/road/brakes/', 'Parts'],
      ['/en/tools/', 'Tools'],
      ['/en/tools/chain-whip/', 'Tools'],
      ['/en/guides/', 'Guides'],
      ['/en/guides/fix-a-flat/', 'Guides'],
    ] as const) {
      await page.goto(path);
      await expect(nav.locator('[aria-current="true"]')).toHaveText(current);
    }
  });

  test('the theme and language controls match, and expanding moves nothing', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/en/');
    const theme = page.locator('[data-theme-switch]');
    const language = page.locator('.lang-toggle');
    const read = (selector: string) =>
      page.locator(selector).evaluate((el) => {
        const style = getComputedStyle(el);
        return [style.borderTopWidth, style.borderTopColor, Math.round(el.getBoundingClientRect().height)];
      });
    expect(await read('[data-theme-switch]')).toEqual(await read('.lang-toggle'));
    const before = await language.boundingBox();
    const search = await page.getByRole('button', { name: 'Search' }).boundingBox();
    await theme.hover();
    expect(await language.boundingBox()).toEqual(before);
    expect(await page.getByRole('button', { name: 'Search' }).boundingBox()).toEqual(search);
  });

  for (const width of [360, 390, 430]) {
    test(`on a ${width}px phone the logo and controls share a row, in the longest language`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/it/');
      const brand = (await page.locator('.brand').boundingBox())!;
      const controls = (await page.locator('.site-controls').boundingBox())!;
      expect(controls.y).toBeLessThan(brand.y + brand.height);
    });
  }

  for (const lang of locales) {
    for (const width of [320, 390, 640, 768, 1280]) {
      test(`nothing overflows: ${lang} at ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 800 });
        await page.goto(`/${lang}/`);
        expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
      });
    }
  }
});
