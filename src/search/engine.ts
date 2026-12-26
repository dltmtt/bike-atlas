import MiniSearch from 'minisearch';
import type { Locale } from '../i18n/locales';

export interface SearchDoc {
  id: string;
  kind: 'part' | 'tool' | 'guide';
  href: string;
  name: string;
  aliases: string[];
  summary: string;
  /** Plain-language phrases: how someone describes the item without knowing its name. */
  terms: string[];
  /** Longer text, such as the item's role and signs of wear. */
  body: string;
  /** Names in other languages, so a known foreign name still finds the item. */
  otherNames: string[];
  art: string;
}

export interface SearchHit extends SearchDoc {
  /** Set when the query matched another name for the item rather than its own. */
  matchedAlias?: string;
}

const STOP_WORDS: Record<string, Set<string>> = {
  en: new Set(
    'a an and are at bike bicycle can do does for from how i in is it its me my near of on or part that the thing this to tool what when where which with'.split(
      ' ',
    ),
  ),
  it: new Set(
    'a al all alla alle agli ai attrezzo bici bicicletta che chi come con cosa da dal dalla dei del dell della delle di dove e gli i il in la le lo mia mio nel nell nella per quando quello si su sul sull sulla tra un una uno vicino'.split(
      ' ',
    ),
  ),
  fr: new Set(
    'a au aux avec ca ce ces comment dans de des du en est et la le les ma mes mon on ou outil par pour pres qu quand que quel quelle qui sur un une velo bicyclette chose'.split(
      ' ',
    ),
  ),
  de: new Set(
    'am an auf aus bei das dem den der des die ein eine einem einen einer es fahrrad fur im in ist ich mein meine mit nahe neben oder rad teil und von wann was werkzeug wie wo zu zum zur'.split(
      ' ',
    ),
  ),
  es: new Set(
    'a al bici bicicleta como con cual cuando de del donde el en es herramienta la las lo los mi mis o para pieza por que se su sobre un una y cerca cosa'.split(
      ' ',
    ),
  ),
};

const fold = (word: string) =>
  word
    .toLowerCase()
    .replace(/ß/g, 'ss')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '');

/** A light stem, so singular and plural match ("wheel"/"wheels", "ruota"/"ruote"). */
function stem(word: string, lang: Locale) {
  if (word.length <= 3 || /\d/.test(word)) return word;
  if (lang === 'it') {
    return word.replace(/(chi|ghi|io|[aeio])$/, (m) => (m === 'chi' ? 'c' : m === 'ghi' ? 'g' : ''));
  }
  if (lang === 'es') {
    if (word.length === 4) return word.replace(/s$/, '');
    return word.replace(/(es|as|os|s|a|o|e)$/, '');
  }
  if (lang === 'fr') {
    if (word.length === 4) return word.replace(/[sx]$/, '');
    return word.replace(/(es|x|s|e)$/, '');
  }
  if (lang === 'de') return word.replace(/(en|er|e|n|s)$/, '');
  if (word.endsWith('ss')) return word;
  if (word.length > 4 && word.endsWith('ies')) return `${word.slice(0, -3)}y`;
  if (/(ch|sh|x|z|s)es$/.test(word)) return word.slice(0, -2);
  return word.replace(/s$/, '');
}

const MAX_RESULTS = 8;
/** Results far below the best one are usually coincidental matches. */
const MIN_RELATIVE_SCORE = 0.22;

export function createSearch(docs: SearchDoc[], lang: Locale) {
  const processTerm = (term: string) => {
    const word = fold(term);
    if (word.length < 2 || STOP_WORDS[lang].has(word)) return null;
    const stemmed = stem(word, lang);
    if (STOP_WORDS[lang].has(stemmed)) return null;
    return stemmed;
  };

  const index = new MiniSearch<SearchDoc>({
    fields: ['name', 'aliases', 'terms', 'summary', 'body', 'otherNames'],
    extractField: (doc, field) => {
      const value = doc[field as keyof SearchDoc];
      return Array.isArray(value) ? value.join(' ') : (value as string);
    },
    processTerm,
  });
  index.addAll(docs);
  const byId = new Map(docs.map((d) => [d.id, d]));

  const tokens = (text: string) =>
    text
      .split(/[\s\p{P}]+/u)
      .map(processTerm)
      .filter((t): t is string => Boolean(t));

  /**
   * How directly an item's own wording matches, which outranks the full-text score because that
   * score rewards repetition. Matched terms are used so that typos and partial words count too.
   */
  function matchTier(doc: SearchDoc, queryTokens: string[], matchedTerms: string[]) {
    const uniqueQuery = [...new Set(queryTokens)];
    const matches = (phrase: string) => {
      const uniqueWords = [...new Set(tokens(phrase))];
      const found = uniqueWords.filter((word) => matchedTerms.includes(word)).length;
      return {
        exact: found === uniqueWords.length && uniqueWords.length === uniqueQuery.length,
        all: found >= uniqueQuery.length,
      };
    };
    const phrases = [doc.name, ...doc.aliases, ...doc.terms].map(matches);
    if (phrases.some((p) => p.exact)) return 3;
    if (matches(doc.name).all) return 2;
    if ([...doc.aliases, ...doc.terms].map(matches).some((p) => p.all)) return 1;
    return 0;
  }

  return (query: string): SearchHit[] => {
    const queryTokens = tokens(query);
    const results = index
      .search(query, {
        boost: { name: 6, aliases: 4, terms: 4, otherNames: 2, summary: 1.5, body: 0.5 },
        prefix: (term) => term.length >= 3,
        fuzzy: (term) => (term.length >= 5 ? 0.2 : false),
      })
      .map((result) => {
        const doc = byId.get(result.id as string)!;
        // People more often look for a part, so parts win close calls against tools.
        const score = result.score * (doc.kind === 'part' ? 1.25 : 1);
        return { result, doc, score, tier: matchTier(doc, queryTokens, result.terms) };
      })
      .toSorted((a, b) => b.tier - a.tier || b.score - a.score);
    const best = Math.max(0, ...results.map((r) => r.score));
    return results
      .filter(({ score, tier }) => tier > 0 || score >= best * MIN_RELATIVE_SCORE)
      .slice(0, MAX_RESULTS)
      .map(({ result, doc, tier }, position) => {
        const hitIn = (field: string) => Object.values(result.match).some((fields) => fields.includes(field));
        const matched = Object.keys(result.match);
        // Weak matches on a common word would make this line noise, so only strong results show it.
        const showAlias = (position === 0 || tier === 3) && hitIn('aliases') && !hitIn('name');
        const matchedAlias = showAlias
          ? doc.aliases.find((alias) => tokens(alias).some((word) => matched.includes(word)))
          : undefined;
        return { ...doc, matchedAlias };
      });
  };
}
