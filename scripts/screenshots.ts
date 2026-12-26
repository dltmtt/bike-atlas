// Regenerates the install-dialog screenshots. Run with `bun run screenshots` while `bun run preview` is running.
import { mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { chromium } from '@playwright/test';
import sharp from 'sharp';

const out = join(resolve(import.meta.dir, '..'), 'public/screenshots');
mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
try {
  for (const [name, width, height] of [
    ['wide', 1280, 800],
    ['narrow', 390, 844],
  ] as const) {
    const page = await browser.newPage({ viewport: { width, height } });
    try {
      await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
      await page.goto(`${process.env.PREVIEW_URL ?? 'http://localhost:4321'}/en/?part=rear-derailleur`);
      await page.locator('.panel-open').waitFor({ state: 'visible' });
      await page.evaluate(() => document.fonts.ready);
      const image = await page.screenshot();
      await sharp(image)
        .png({ compressionLevel: 9 })
        .toFile(join(out, `${name}.png`));
    } finally {
      await page.close();
    }
  }
} finally {
  await browser.close();
}
