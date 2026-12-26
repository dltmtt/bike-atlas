import type { APIRoute } from 'astro';
import { bikeOrder } from '../data/catalog';
import { bikeHref, langPaths, strings, type Locale } from '../i18n';

export const getStaticPaths = langPaths;

export const GET: APIRoute = ({ params }) => {
  const lang = params.lang as Locale;
  const t = strings[lang];
  return new Response(
    JSON.stringify({
      id: '/',
      name: t.siteName,
      short_name: t.siteName,
      description: t.siteDescription,
      lang,
      dir: 'ltr',
      start_url: `/${lang}/`,
      scope: '/',
      display: 'standalone',
      display_override: ['standalone', 'minimal-ui'],
      orientation: 'any',
      theme_color: '#eef4f2',
      background_color: '#eef4f2',
      categories: ['education', 'reference', 'sports'],
      launch_handler: { client_mode: 'navigate-existing' },
      prefer_related_applications: false,
      icons: [{ sizes: 'any', src: 'icons/icon.svg', type: 'image/svg+xml', purpose: 'any maskable' }],
      shortcuts: [
        ...bikeOrder.map((bike) => ({ name: t.bikes[bike].name, url: bikeHref(lang, bike) })),
        { name: t.toolsNav, url: `/${lang}/tools/` },
        { name: t.guidesNav, url: `/${lang}/guides/` },
      ],
      screenshots: [
        { src: 'screenshots/wide.png', sizes: '1280x800', type: 'image/png', form_factor: 'wide', label: t.homeTitle },
        {
          src: 'screenshots/narrow.png',
          sizes: '390x844',
          type: 'image/png',
          form_factor: 'narrow',
          label: t.homeTitle,
        },
      ],
    }),
    { headers: { 'Content-Type': 'application/manifest+json' } },
  );
};
