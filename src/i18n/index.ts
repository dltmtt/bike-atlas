import en from './en.json';
import it from './it.json';
import fr from './fr.json';
import de from './de.json';
import es from './es.json';
import { locales, type Locale } from './locales';

export type Strings = typeof en;
// The annotation makes a missing key in any locale a type error.
export const strings: Record<Locale, Strings> = { en, it, fr, de, es };

export const areaNames = Object.fromEntries(locales.map((l) => [l, strings[l].areas])) as unknown as Record<
  Locale,
  Record<string, string>
>;

export const isLocale = (v: string | undefined): v is Locale => locales.includes(v as Locale);
export const langPaths = () => locales.map((lang) => ({ params: { lang } }));
export const partHref = (lang: Locale, id: string) => `/${lang}/parts/${id}/`;
export const toolHref = (lang: Locale, id: string) => `/${lang}/tools/${id}/`;
export const guideHref = (lang: Locale, id: string) => `/${lang}/guides/${id}/`;
/** The road bike is the home page; other bikes have their own address. */
export const bikeHref = (lang: Locale, bike: string) => (bike === 'road' ? `/${lang}/` : `/${lang}/${bike}/`);
export const areaHref = (lang: Locale, bike: string, area: string, exploded = false) =>
  `/${lang}/${bike}/${area}/${exploded ? 'exploded/' : ''}`;
export { locales };
export type { Locale };
