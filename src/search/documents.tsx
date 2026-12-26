import { renderToStaticMarkup } from 'react-dom/server';
import { sceneFor } from '../art/scenes';
import { GuideDrawing } from '../art/guides';
import { ToolDrawing } from '../art/tools';
import { getTool, guides, ordering, parts, tools } from '../data/catalog';
import terms from '../data/search-terms.json';
import { guideHref, locales, partHref, toolHref, type Locale } from '../i18n';
import type { SearchDoc } from './engine';

const searchTerms = terms as Record<string, Record<Locale, string[]>>;
const others = (lang: Locale) => locales.filter((l) => l !== lang);

/** One clear drawing of the part on its own. The browser fits the view to it when shown. */
function partArt(id: string) {
  // Brake pads are hidden inside the caliper on the bike, so use the exploded drawing.
  const sources = id === 'brake-pads' ? ['brakes:exploded'] : ['whole', 'city', 'mountain'];
  const item = sources.flatMap((s) => sceneFor(s).items).findLast((i) => i.part === id)!;
  return renderToStaticMarkup(
    <svg className="tool-svg" aria-hidden="true" data-fit="true">
      {item.node}
    </svg>,
  );
}

export function searchDocuments(lang: Locale): SearchDoc[] {
  return [
    ...parts.map((part): SearchDoc => {
      const text = part.text[lang];
      return {
        id: part.id,
        kind: 'part',
        href: partHref(lang, part.id),
        name: text.name,
        aliases: text.aliases,
        summary: text.summary,
        terms: searchTerms[part.id]![lang],
        body: `${text.role} ${text.location} ${text.wear} ${ordering[part.id]![lang].map((c) => `${c.name} ${c.how}`).join(' ')}`,
        otherNames: others(lang).map((l) => part.text[l].name),
        art: partArt(part.id),
      };
    }),
    ...tools.map((tool): SearchDoc => {
      const text = tool.text[lang];
      return {
        id: tool.id,
        kind: 'tool',
        href: toolHref(lang, tool.id),
        name: text.name,
        aliases: text.aliases,
        summary: text.summary,
        terms: searchTerms[tool.id]![lang],
        body: `${text.use} ${text.tip}`,
        otherNames: others(lang).map((l) => tool.text[l].name),
        art: renderToStaticMarkup(<ToolDrawing id={tool.id} />),
      };
    }),
    ...guides.map((guide): SearchDoc => {
      const text = guide.text[lang];
      return {
        id: guide.id,
        kind: 'guide',
        href: guideHref(lang, guide.id),
        name: text.title,
        aliases: [],
        summary: text.summary,
        terms: searchTerms[guide.id]![lang],
        body: [
          ...text.steps.map((step) => step.title),
          ...guide.supplies.map((supply) => getTool(supply.id).text[lang].name),
        ].join(' '),
        otherNames: others(lang).map((l) => guide.text[l].title),
        art: renderToStaticMarkup(<GuideDrawing id={guide.cover} lang={lang} />),
      };
    }),
  ];
}
