import { expect, test } from '@playwright/test';

test('clicking a number shows the part and updates the address', async ({ page }) => {
  await page.goto('/en/');
  await page.locator('[data-pin="rear-derailleur"]').click();
  await expect(page.getByRole('heading', { name: 'Rear derailleur' })).toBeVisible();
  await expect(page).toHaveURL(/part=rear-derailleur/);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('heading', { name: 'Choose a part' })).toBeVisible();
  await expect(page).not.toHaveURL(/part=/);
});

test('clicking the drawing itself selects a part', async ({ page }) => {
  await page.goto('/en/road/cockpit/');
  await page.locator('.hit[data-part="stem"]').click();
  await expect(page.getByRole('heading', { name: 'Stem', exact: true })).toBeVisible();
});

test('a keyboard can reach and activate numbers', async ({ page }) => {
  await page.goto('/en/road/cockpit/');
  const pin = page.locator('[data-pin="handlebar"]');
  await pin.focus();
  await expect(pin).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Handlebar', exact: true })).toBeVisible();
});

test('the selected part is kept when switching to the exploded view and language', async ({ page }) => {
  await page.goto('/en/road/drivetrain/');
  await page.locator('[data-pin="chain"]').click();
  await page.getByRole('link', { name: 'Exploded' }).click();
  await expect(page).toHaveURL(/exploded\/\?part=chain/);
  await expect(page.getByRole('heading', { name: 'Chain', exact: true })).toBeVisible();
  await page.locator('.lang-toggle').hover();
  await page.getByRole('link', { name: 'Italiano' }).click();
  await expect(page).toHaveURL(/\/it\/road\/drivetrain\/exploded\/\?part=chain/);
  await expect(page.getByRole('heading', { name: 'Catena', exact: true })).toBeVisible();
});

test('works without JavaScript: numbers are links to part pages', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/it/road/brakes/');
  await page.locator('[data-pin="brake-pads"]').click();
  await expect(page).toHaveURL(/\/it\/parts\/brake-pads\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Pastiglie freno');
  await context.close();
});

test('theme choice persists and overrides the system setting', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/en/');
  await page.locator('[data-theme-switch]').hover();
  await page.getByRole('button', { name: 'Dark' }).click();
  const background = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  await expect.poll(background).toBe('rgb(12, 22, 21)');
  await page.reload();
  await expect.poll(background).toBe('rgb(12, 22, 21)');
  await expect(page.locator('meta[name="theme-color"]').first()).toHaveAttribute('content', '#0c1615');
});

test('phones: details open as a sheet that swipes away', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/en/road/cockpit/');
  await page.locator('[data-pin="stem"]').click();
  const sheet = page.locator('.panel-open');
  await expect(sheet).toBeVisible();
  const handle = await page.locator('.sheet-handle').boundingBox();
  await page.mouse.move(handle!.x + 100, handle!.y + 10);
  await page.mouse.down();
  await page.mouse.move(handle!.x + 100, handle!.y + 200, { steps: 5 });
  await page.mouse.up();
  await expect(sheet).toHaveCount(0);
});

test('phones: the selected part stays visible above the sheet', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/en/road/drivetrain/?part=rear-derailleur');
  await expect(page.locator('.panel-open')).toBeVisible();
  const sheet = (await page.locator('.panel-open').boundingBox())!;
  const part = (await page.locator('.lit').boundingBox())!;
  expect(part.y).toBeGreaterThanOrEqual(0);
  expect(part.y + part.height).toBeLessThanOrEqual(sheet.y);
});

for (const width of [320, 390, 600, 768, 1000, 1100, 1280, 1920]) {
  test(`number targets are at least 24px wide at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/en/road/drivetrain/');
    for (const pin of await page.locator('.pin-mark circle').all()) {
      const box = await pin.boundingBox();
      expect(box!.width).toBeGreaterThanOrEqual(24);
    }
  });
}

test.describe('bike types', () => {
  for (const [width, path] of [
    [1360, '/en/'],
    [1360, '/it/city/'],
    [1024, '/it/mountain/'],
    [768, '/en/city/'],
    [390, '/it/road/brakes/'],
    [320, '/it/city/'],
  ] as const) {
    test(`the bike name is centered between its arrows: ${path} at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(path);
      const box = async (selector: string) => (await page.locator(selector).boundingBox())!;
      const prev = await box('[data-bike-prev] .arrow-icon');
      const next = await box('[data-bike-next] .arrow-icon');
      const name = await box('.bike-switch strong span');
      expect(Math.abs(name.x + name.width / 2 - (prev.x + next.x + next.width) / 2)).toBeLessThanOrEqual(1);
      expect(Math.abs(name.y + name.height / 2 - (prev.y + prev.height / 2))).toBeLessThanOrEqual(1);
      // The name and count never touch the arrows.
      const count = await page.locator('.bike-switch small').boundingBox();
      expect(name.x).toBeGreaterThan(prev.x + prev.width);
      expect(Math.max(name.x + name.width, count ? count.x + count.width : 0)).toBeLessThan(next.x);
    });
  }

  test('the arrows go through every bike and back', async ({ page }) => {
    await page.goto('/en/');
    await expect(page.locator('.bike-switch strong')).toContainText('Road bike');
    await page.locator('[data-bike-next]').click();
    await expect(page).toHaveURL(/\/en\/city\/$/);
    await expect(page.locator('.bike-switch strong')).toContainText('City bike');
    await page.locator('[data-bike-next]').click();
    await expect(page).toHaveURL(/\/en\/mountain\/$/);
    await page.locator('[data-bike-next]').click();
    await expect(page).toHaveURL(/\/en\/$/);
    await page.locator('[data-bike-prev]').click();
    await expect(page).toHaveURL(/\/en\/mountain\/$/);
  });

  test('the arrow keys also change bike, but not while searching', async ({ page }) => {
    await page.goto('/en/');
    await expect(page.locator('.plate-svg')).toBeVisible();
    await page.waitForLoadState('networkidle');
    await page.getByRole('button', { name: 'Search' }).click();
    await page.keyboard.press('ArrowRight');
    await expect(page).toHaveURL(/\/en\/$/);
    await page.keyboard.press('Escape');
    await page.keyboard.press('ArrowRight');
    await expect(page).toHaveURL(/\/en\/city\/$/);
  });

  test('a selected part stays selected on a bike that has it', async ({ page }) => {
    await page.goto('/en/');
    await page.locator('[data-pin="chain"]').click();
    await page.locator('[data-bike-next]').click();
    await expect(page).toHaveURL(/\/en\/city\/\?part=chain$/);
    await expect(page.getByRole('heading', { name: 'Chain', exact: true })).toBeVisible();
  });

  test('a bike without the selected part says so', async ({ page }) => {
    await page.goto('/en/');
    await page.locator('[data-pin="bar-tape"]').click();
    await page.locator('[data-bike-next]').click();
    await expect(page.getByRole('heading', { name: 'Bar tape: not on this bike.' })).toBeVisible();
    await page.locator('[data-bike-next]').click();
    await expect(page).toHaveURL(/part=bar-tape/);
    await expect(page.getByRole('heading', { name: 'Bar tape: not on this bike.' })).toBeVisible();
  });

  test('changing bike keeps the area when the other bike has it, and leaves it when not', async ({ page }) => {
    await page.goto('/en/road/drivetrain/exploded/');
    await page.locator('[data-bike-next]').click();
    await expect(page).toHaveURL(/\/en\/city\/drivetrain\/exploded\/$/);
    await page.goto('/en/mountain/suspension/');
    await page.locator('[data-bike-next]').click();
    await expect(page).toHaveURL(/\/en\/$/);
  });

  test('parts found only on other bikes have pages and link back', async ({ page }) => {
    await page.goto('/it/parts/rear-shock/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Ammortizzatore posteriore');
    await page.locator('.names').getByRole('link', { name: 'Mountain bike' }).click();
    await expect(page).toHaveURL(/\/it\/mountain\/\?part=rear-shock$/);
    await expect(page.getByRole('heading', { name: 'Ammortizzatore posteriore' })).toBeVisible();
  });
});

test('leaders paint behind pins, and the lit pin and label paint on top', async ({ page }) => {
  await page.goto('/en/');
  await page.locator('[data-pin="lights"]').click();
  await expect(page.locator('.pin-overlay .pin-label')).toBeVisible();
  const stacking = await page.locator('.pins').evaluate((pins) => {
    const first = pins.firstElementChild;
    const last = pins.lastElementChild;
    return {
      firstIsLeaders: first?.classList.contains('pin-leaders') ?? false,
      leaderInsidePin: pins.querySelector('.pin .leader') !== null,
      lastIsOverlay: last?.classList.contains('pin-overlay') ?? false,
      overlayChildren: [...(last?.children ?? [])].map((el) => el.getAttribute('class')),
    };
  });
  expect(stacking).toEqual({
    firstIsLeaders: true,
    leaderInsidePin: false,
    lastIsOverlay: true,
    overlayChildren: ['pin-mark', 'pin-label'],
  });
});

test('with reduced motion, the search background appears at once', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/en/');
  await page.getByRole('button', { name: 'Search' }).click();
  const duration = await page
    .locator('[data-search-dialog]')
    .evaluate((d) => getComputedStyle(d, '::backdrop').transitionDuration);
  expect(Number.parseFloat(duration)).toBeLessThanOrEqual(0);
});

test('without JavaScript, the languages are simply listed', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/en/');
  await expect(page.locator('.lang-menu').getByRole('link', { name: 'Italiano' })).toBeVisible();
  await context.close();
});

test('guide and tool pages give each view transition name to one element only', async ({ page }) => {
  for (const path of ['/en/guides/replace-cassette/', '/en/tools/torque-wrench/', '/en/parts/chain/']) {
    await page.goto(path);
    const names = await page.evaluate(() =>
      [...document.querySelectorAll('*')]
        .map((el) => getComputedStyle(el).viewTransitionName)
        .filter((n) => n !== 'none'),
    );
    expect(new Set(names).size).toBe(names.length);
  }
});

for (const [path, bikeName] of [
  ['/en/', 'Road bike'],
  ['/en/city/', 'City bike'],
  ['/en/mountain/', 'Mountain bike'],
] as const) {
  test(`${path} keeps the same heading, and names its bike in the switcher`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Know your bike, part by part');
    await expect(page.locator('.bike-switch strong')).toContainText(bikeName);
  });
}
