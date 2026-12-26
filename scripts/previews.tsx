// Regenerates the social preview images in public/previews. Run with `bun run previews`.
// They are made ahead of time because sites usually build on servers without a browser.
import { mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { chromium } from '@playwright/test';
import sharp from 'sharp';
import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { GuideDrawing } from '../src/art/guides';
import { bikeSceneId } from '../src/art/scenes';
import { ToolDrawing } from '../src/art/tools';
import { Plate } from '../src/components/Plate';
import { areaOfPart, bikeOrder, bikesWithPart, guides, parts, tools } from '../src/data/catalog';
import { strings, type Locale } from '../src/i18n';
import { locales } from '../src/i18n/locales';

const root = resolve(import.meta.dir, '..');
const stylesheet = readFileSync(join(root, 'src/styles/global.css'), 'utf8');
const fontUrl = (path: string) => `file://${join(root, 'node_modules', path)}`;
const fonts = `
@font-face { font-family: 'Archivo Variable'; font-weight: 100 900; font-stretch: 62% 125%;
  src: url('${fontUrl('@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2')}') format('woff2'); }
@font-face { font-family: 'Archivo Variable'; font-weight: 100 900; font-stretch: 62% 125%;
  unicode-range: U+0100-02BA; src: url('${fontUrl('@fontsource-variable/archivo/files/archivo-latin-ext-wdth-normal.woff2')}') format('woff2'); }
@font-face { font-family: 'IBM Plex Mono'; font-weight: 500;
  src: url('${fontUrl('@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2')}') format('woff2'); }
@font-face { font-family: 'IBM Plex Mono'; font-weight: 500;
  unicode-range: U+0100-02BA; src: url('${fontUrl('@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-ext-500-normal.woff2')}') format('woff2'); }`;

const layout = `
html, body { margin: 0; width: 1200px; height: 630px; overflow: hidden; background: var(--paper); min-height: 0; display: block; }
*, *::before, *::after { animation: none !important; transition: none !important; }
.card { box-sizing: border-box; width: 1200px; height: 630px; padding: 44px; display: grid;
  grid-template-columns: 470px minmax(0, 1fr); gap: 36px; }
.words { display: flex; flex-direction: column; min-width: 0; }
.brand-row { display: flex; align-items: center; gap: 12px; font: 800 26px/1 var(--font); font-stretch: 118%; }
.mark { width: 30px; height: 30px; border-radius: 50%; border: 5px solid var(--ink); position: relative; box-sizing: border-box; }
.mark::after { content: ''; position: absolute; inset: 5px; border-radius: 50%; background: var(--accent); }
.kind { margin-top: auto; font: 500 20px/1.2 var(--mono); text-transform: uppercase; letter-spacing: 0.06em; color: var(--accent); }
h1 { margin-top: 12px; font-stretch: 118%; letter-spacing: -0.015em; text-wrap: balance; hyphens: auto; overflow-wrap: break-word; }
.summary { margin: 16px 0 0; font: 400 25px/1.32 var(--font); color: var(--muted); text-wrap: pretty; }
.picture { background: var(--sheet); border: 2px solid var(--rule); display: grid; place-items: center; padding: 24px; min-width: 0; min-height: 0; }
.picture svg { width: 100%; max-height: 490px; }`;

interface Preview {
  file: string;
  kind: string;
  title: string;
  summary: string;
  picture: ReactNode;
}

const plate = (sceneId: string, highlight?: string[]) => (
  <Plate sceneId={sceneId} label="" parts={[]} highlight={highlight} isStatic />
);

function previewsFor(lang: Locale): Preview[] {
  const t = strings[lang];
  return [
    ...bikeOrder.map((bike) => ({
      file: `bike-${bike}`,
      kind: t.bikes[bike].name,
      title: t.homeTitle,
      summary: t.homeIntro,
      picture: plate(bikeSceneId(bike)),
    })),
    {
      file: 'tools',
      kind: t.toolsNav,
      title: t.toolsTitle,
      summary: t.toolsIntro,
      picture: <ToolDrawing id="multi-tool" />,
    },
    {
      file: 'guides',
      kind: t.guidesNav,
      title: t.guidesTitle,
      summary: t.guidesIntro,
      picture: <GuideDrawing id="cassette-whip" lang={lang} />,
    },
    ...parts.map((part) => {
      const bike = bikesWithPart(part.id)[0]!;
      return {
        file: `parts-${part.id}`,
        kind: t.kindPart,
        title: part.text[lang].name,
        summary: part.text[lang].summary,
        picture: plate(bikeSceneId(bike, areaOfPart(bike, part.id)), [part.id]),
      };
    }),
    ...tools.map((tool) => ({
      file: `tools-${tool.id}`,
      kind: t.kindTool,
      title: tool.text[lang].name,
      summary: tool.text[lang].summary,
      picture: <ToolDrawing id={tool.id} />,
    })),
    ...guides.map((guide) => ({
      file: `guides-${guide.id}`,
      kind: t.kindGuide,
      title: guide.text[lang].title,
      summary: guide.text[lang].summary,
      picture: <GuideDrawing id={guide.cover} lang={lang} />,
    })),
  ];
}

/** Long titles and long compound words (e.g. German) get smaller type so they fit cleanly without mid-word breaks. */
const titleSize = (title: string) => {
  const longestWord = Math.max(...title.split(/[\s\-–/()]+/).map((w) => w.length));
  if (longestWord >= 21) return 32;
  if (longestWord >= 17) return 38;
  if (longestWord >= 14) return 44;
  return title.length > 34 ? 44 : title.length > 20 ? 52 : title.length > 12 ? 60 : 68;
};

const shell = join(root, 'node_modules/.cache/previews/shell.html');
mkdirSync(dirname(shell), { recursive: true });
writeFileSync(shell, `<!doctype html><meta charset="utf-8"><style>${fonts}${stylesheet}${layout}</style><body></body>`);

const out = join(root, 'public/previews');
const tmp = join(root, 'public/previews.tmp');
rmSync(tmp, { recursive: true, force: true });
mkdirSync(tmp, { recursive: true });

const browser = await chromium.launch();
let count = 0;
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
  await page.goto(`file://${shell}`);

  for (const lang of locales) {
    mkdirSync(join(tmp, lang), { recursive: true });
    for (const preview of previewsFor(lang)) {
      const html = renderToStaticMarkup(
        <div className="card">
          <div className="words">
            <div className="brand-row">
              <span className="mark" />
              {strings[lang].siteName}
            </div>
            <div className="kind">{preview.kind}</div>
            <h1 style={{ fontSize: titleSize(preview.title) }}>{preview.title}</h1>
            <p className="summary">{preview.summary}</p>
          </div>
          <div className="picture">{preview.picture}</div>
        </div>,
      );
      await page.evaluate(
        ([markup, locale]) => {
          document.documentElement.lang = locale!;
          document.body.innerHTML = markup!;
          return document.fonts.ready;
        },
        [html, lang],
      );
      // A reduced palette suits flat drawings, and makes these files several times smaller.
      const image = await page.screenshot();
      await sharp(image)
        .png({ palette: true, quality: 90, compressionLevel: 9 })
        .toFile(join(tmp, lang, `${preview.file}.png`));
      count++;
    }
  }
} finally {
  await browser.close();
}

rmSync(out, { recursive: true, force: true });
renameSync(tmp, out);
console.log(`Wrote ${count} previews`);
