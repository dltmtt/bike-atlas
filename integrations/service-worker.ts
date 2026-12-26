import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { AstroIntegration } from 'astro';
import { locales } from '../src/i18n/locales';

const OFFLINE_EXCLUDE = [/^sw\.js$/, /^screenshots\//, /^previews\//, /\.webmanifest$/];
// Only the alphabets the app is written in. Other font subsets are never requested.
const UNUSED_FONT = /(cyrillic|greek|vietnamese|devanagari|thai)[^/]*\.woff2?$/;

async function filesIn(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true, recursive: true });
  return entries.filter((e) => e.isFile()).map((e) => join(e.parentPath, e.name));
}

const languageOf = (path: string) => locales.find((l) => path.startsWith(`${l}/`) || path === `search-index.${l}.json`);

const worker = (
  version: string,
  core: string[],
  byLanguage: Record<string, string[]>,
) => `// Generated at build time by integrations/service-worker.ts.
const CACHE = 'bike-atlas-${version}';
const CORE = ${JSON.stringify(core)};
const BY_LANGUAGE = ${JSON.stringify(byLanguage)};

// A language's own home page is saved last, in its own step, so finding it means the whole language was saved.
const saveLanguage = async (cache, lang) => {
  const home = '/' + lang + '/';
  await cache.addAll(BY_LANGUAGE[lang].filter((url) => url !== home));
  await cache.add(home);
};

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      await cache.addAll(CORE);
      // An update keeps the languages that were already saved.
      const saved = await Promise.all(Object.keys(BY_LANGUAGE).map(async (lang) => [lang, await caches.match('/' + lang + '/')]));
      await Promise.all(saved.filter(([, page]) => page).map(([lang]) => saveLanguage(cache, lang)));
    })(),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('bike-atlas-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('message', (event) => {
  // The page asks for this when someone accepts the "new version" prompt.
  if (event.data === 'activate-update') self.skipWaiting();
  if (event.data && event.data.saveLanguage && BY_LANGUAGE[event.data.saveLanguage]) {
    event.waitUntil(
      caches.open(CACHE).then(async (cache) => {
        if (!(await cache.match('/' + event.data.saveLanguage + '/'))) await saveLanguage(cache, event.data.saveLanguage);
      }),
    );
  }
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== location.origin) return;
  event.respondWith(respond(request, url));
});

async function respond(request, url) {
  const cache = await caches.open(CACHE);
  const path = url.pathname.endsWith('/') || url.pathname.includes('.') ? url.pathname : url.pathname + '/';
  const hit = await cache.match(path);
  if (hit) return hit;
  try {
    return await fetch(request);
  } catch (error) {
    if (request.mode === 'navigate') return (await cache.match('/404.html')) ?? Response.error();
    throw error;
  }
}
`;

/** Writes sw.js. The shared files are saved at once, and a language's pages when it is first used. */
export default function serviceWorker(): AstroIntegration {
  return {
    name: 'service-worker',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const root = fileURLToPath(dir);
        const hash = createHash('sha256');
        const core: string[] = [];
        const byLanguage: Record<string, string[]> = Object.fromEntries(locales.map((l) => [l, []]));
        const sizes: Record<string, number> = {};
        for (const file of (await filesIn(root)).toSorted()) {
          const path = relative(root, file).replaceAll('\\', '/');
          if (OFFLINE_EXCLUDE.some((re) => re.test(path)) || UNUSED_FONT.test(path)) continue;
          const body = await readFile(file);
          hash.update(path).update(body);
          const url = '/' + path.replace(/(^|\/)index\.html$/, '$1');
          const lang = languageOf(path);
          (lang ? byLanguage[lang]! : core).push(url);
          sizes[lang ?? 'shared'] = (sizes[lang ?? 'shared'] ?? 0) + body.length;
        }
        for (const lang of locales) {
          const list = byLanguage[lang]!;
          const home = `/${lang}/`;
          list.splice(list.indexOf(home), 1);
          list.push(home);
        }
        await writeFile(join(root, 'sw.js'), worker(hash.digest('hex').slice(0, 12), core, byLanguage));
        const sized = Object.entries(sizes).map(([k, v]) => `${k} ${(v / 1e6).toFixed(1)} MB`);
        logger.info(`Offline cache: ${sized.join(', ')}`);
      },
    },
  };
}
