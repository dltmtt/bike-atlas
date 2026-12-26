import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const paths = [
  '/en/',
  '/it/',
  '/en/road/drivetrain/',
  '/it/road/brakes/exploded/',
  '/en/road/wheels/exploded/',
  '/en/parts/rear-derailleur/',
  '/it/parts/disc-rotor/',
  '/en/city/',
  '/it/mountain/',
  '/en/city/accessories/exploded/',
  '/it/mountain/suspension/',
  '/en/guides/',
  '/it/guides/',
  '/en/guides/fix-a-flat/',
  '/it/guides/replace-brake-pads/',
  '/en/tools/',
  '/it/tools/',
  '/it/tools/torque-wrench/',
  '/en/tools/bike-stand/',
  '/404.html',
  '/it/not-found/',
];

for (const scheme of ['light', 'dark'] as const) {
  for (const path of paths) {
    test(`no axe violations: ${path} (${scheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
      await page.goto(path);
      await page.waitForLoadState('networkidle');
      const { violations } = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`)).toEqual([]);
    });
  }
}

test('no axe violations with a part selected, in a phone layout', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/en/road/drivetrain/?part=chain');
  await expect(page.locator('.panel-open')).toBeVisible();
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(violations.map((v) => v.id)).toEqual([]);
});

test('no axe violations with the language menu open', async ({ page }) => {
  await page.goto('/it/parts/chain/');
  await page.locator('.lang-toggle').hover();
  await expect(page.locator('.lang-menu a').first()).toBeVisible();
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(violations.map((v) => v.id)).toEqual([]);
});
