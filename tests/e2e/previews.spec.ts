import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

const pngSize = (path: string) => {
  const png = readFileSync(path);
  return [png.readUInt32BE(16), png.readUInt32BE(20)];
};
const meta = (page: import('@playwright/test').Page, property: string) =>
  page.locator(`meta[property="${property}"]`).getAttribute('content');

for (const [path, title, image] of [
  ['/en/', 'Know your bike, part by part', 'en/bike-road'],
  ['/it/mountain/', 'Mountain bike', 'it/bike-mountain'],
  ['/en/city/brakes/', 'Brakes · City bike', 'en/bike-city'],
  ['/en/parts/derailleur-hanger/', 'Derailleur hanger', 'en/parts-derailleur-hanger'],
  ['/it/parts/chain/', 'Catena', 'it/parts-chain'],
  ['/en/tools/', 'Tools, and what they look like', 'en/tools'],
  ['/it/tools/isopropyl-alcohol/', 'Alcol isopropilico', 'it/tools-isopropyl-alcohol'],
  ['/en/guides/', 'Repair guides', 'en/guides'],
  ['/it/guides/fix-a-flat/', 'Riparare una foratura', 'it/guides-fix-a-flat'],
] as const) {
  test(`${path} has a social preview`, async ({ page, request }) => {
    await page.goto(path);
    expect(await meta(page, 'og:title')).toBe(title);
    expect(await meta(page, 'og:description')).toBeTruthy();
    const url = new URL((await meta(page, 'og:image'))!);
    expect(url.origin).toBe('https://dist.red-cherry-d81f.workers.dev');
    expect(url.pathname).toBe(`/previews/${image}.png`);
    expect(await page.locator('meta[name="twitter:card"]').getAttribute('content')).toBe('summary_large_image');
    expect((await request.get(url.pathname)).ok()).toBe(true);
    expect(pngSize(`public${url.pathname}`)).toEqual([1200, 630]);
  });
}

test('the previews are not downloaded for offline use', () => {
  expect(readFileSync('dist/sw.js', 'utf8')).not.toContain('/previews/');
});

test('guides are shared as articles, and languages point to each other', async ({ page }) => {
  await page.goto('/it/guides/fix-a-flat/');
  expect(await meta(page, 'og:type')).toBe('article');
  expect(await meta(page, 'og:locale')).toBe('it_IT');
  const others = await page
    .locator('meta[property="og:locale:alternate"]')
    .evaluateAll((all) => all.map((m) => m.getAttribute('content')));
  expect(others).toEqual(['en_US', 'fr_FR', 'de_DE', 'es_ES']);
});
