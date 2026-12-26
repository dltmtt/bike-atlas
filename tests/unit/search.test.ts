import { describe, expect, test } from 'bun:test';
import terms from '../../src/data/search-terms.json';
import { guides, parts, tools } from '../../src/data/catalog';
import { locales } from '../../src/i18n/locales';
import { searchDocuments } from '../../src/search/documents';
import { createSearch } from '../../src/search/engine';

const en = createSearch(searchDocuments('en'), 'en');
const it = createSearch(searchDocuments('it'), 'it');
const fr = createSearch(searchDocuments('fr'), 'fr');
const de = createSearch(searchDocuments('de'), 'de');
const es = createSearch(searchDocuments('es'), 'es');
const ids = (hits: { id: string }[]) => hits.map((h) => h.id);

/** Each query must put one of the expected items within the first `within` results. */
const cases = {
  en: [
    ['little wheels near the chain', ['jockey-wheels'], 1],
    ['jockey wheels', ['jockey-wheels'], 1],
    ['rear mech', ['rear-derailleur'], 1],
    ['presta', ['valve'], 1],
    ['spoke nuts', ['spoke-nipples'], 1],
    ['quick release', ['thru-axle'], 1],
    ['wash the bike', ['clean-the-bike'], 1],
    ['check before riding', ['pre-ride-check'], 1],
    ['deralleur hanger', ['derailleur-hanger'], 1],
    ['chain keeps skipping', ['chain', 'cassette'], 1],
    ['thing that holds the saddle', ['seatpost'], 1],
    ['spongy brakes', ['brake-line', 'bleed-kit'], 2],
    ['flat tire', ['inner-tube', 'tire', 'tire-levers', 'patch-kit'], 2],
    ['what grips the rotor', ['brake-pads'], 2],
    ['allen key', ['hex-keys'], 1],
    ['star bolt', ['torx-keys'], 1],
    ['tool to remove cassette', ['lockring-tool', 'chain-whip'], 2],
    ['cut cable', ['cable-cutters'], 1],
    ['creaking when pedaling', ['bottom-bracket'], 1],
    ['tyre', ['tire'], 1],
    ['cambio', ['rear-derailleur'], 1],
    ['squeaky brakes', ['brake-pads'], 1],
    ['wobbly wheel', ['spokes', 'rim', 'spoke-wrench'], 2],
    ['brifter', ['shift-brake-lever'], 1],
    ['middle of the wheel', ['hub'], 1],
    ['pump', ['floor-pump'], 1],
    ['go tubeless', ['set-up-tubeless'], 1],
    ['top up sealant', ['maintain-tubeless'], 1],
    ['dynamo not working', ['fix-dynamo-lights'], 1],
    ['install dynamo lights', ['fit-dynamo-lights'], 1],
    ['dynamo', ['dynamo-hub'], 1],
    ['sealant', ['tubeless-sealant'], 1],
    ['what size tire', ['tire'], 1],
    ['measure rotor', ['disc-rotor'], 1],
    ['seatpost diameter', ['seatpost'], 1],
    ['remove glue', ['isopropyl-alcohol'], 2],
    ['gloves', ['disposable-gloves'], 1],
    ['fenders', ['mudguards'], 1],
    ['noisy chain', ['clean-and-lube-chain', 'chain-lube'], 2],
    ['seat height', ['set-saddle-height'], 2],
    ['gears inside the wheel', ['hub-gear'], 1],
    ['how to fix a flat tire', ['fix-a-flat'], 1],
    ['replace pads', ['replace-brake-pads'], 1],
    ['gears skip', ['adjust-rear-derailleur'], 2],
    ['wrap the handlebar', ['replace-bar-tape'], 2],
    ['hanger', ['derailleur-hanger'], 1],
    ['straighten a bent hanger', ['hanger-gauge', 'derailleur-hanger'], 2],
    ['chain', ['chain'], 1],
    ['brake pads', ['brake-pads'], 1],
  ],
  it: [
    ['rotelline vicino alla catena', ['jockey-wheels'], 1],
    ['lavare la bici', ['clean-the-bike'], 1],
    ['collarino', ['seatpost-clamp'], 1],
    ['borraccia', ['bottle-cage'], 1],
    ['forcelino', ['derailleur-hanger'], 1],
    ['brugola', ['hex-keys'], 1],
    ['freno spugnoso', ['brake-line', 'bleed-kit'], 2],
    ['gomma a terra', ['inner-tube', 'tire'], 2],
    ['pipa', ['stem'], 1],
    ['passare al tubeless', ['set-up-tubeless'], 1],
    ['lattice secco', ['maintain-tubeless'], 1],
    ['dinamo non funziona', ['fix-dynamo-lights'], 1],
    ['misura del disco', ['disc-rotor'], 1],
    ['quale movimento centrale', ['bottom-bracket'], 1],
    ['togliere la colla', ['isopropyl-alcohol'], 2],
    ['portapacchi', ['rack'], 1],
    ['catena rumorosa', ['clean-and-lube-chain', 'chain-lube'], 2],
    ['regolare il sag', ['set-suspension-sag'], 1],
    ['cambiare le pastiglie', ['replace-brake-pads'], 1],
    ['regolare il cambio', ['adjust-rear-derailleur'], 1],
    ['filetto inverso', ['replace-pedals'], 1],
    ['chiave inglese', ['adjustable-wrench'], 1],
    ['scricchiolio quando pedalo', ['bottom-bracket'], 1],
    ['togliere i pignoni', ['lockring-tool', 'chain-whip'], 2],
    ['catena che salta', ['chain', 'cassette'], 2],
    ['sella che scivola', ['seatpost'], 1],
    ['pneumatico', ['tire'], 1],
    ['derailleur hanger', ['derailleur-hanger'], 1],
    ['ruote', ['rim', 'spokes', 'hub', 'tire'], 8],
    ['camera daria', ['inner-tube'], 1],
    ['cambio', ['rear-derailleur'], 1],
    ['forcellino', ['derailleur-hanger'], 1],
    ['freni che fischiano', ['brake-pads'], 1],
  ],
} as const;

describe('search finds the right thing', () => {
  for (const [lang, list] of Object.entries(cases)) {
    const run = lang === 'en' ? en : it;
    for (const [query, expected, within] of list) {
      test(`${lang}: "${query}"`, () => {
        const top = ids(run(query)).slice(0, within);
        expect(top.some((id) => (expected as readonly string[]).includes(id))).toBe(true);
      });
    }
  }
});

describe('search behaves sensibly', () => {
  test('nonsense finds nothing', () => {
    expect(en('qwxzv')).toEqual([]);
    expect(it('qwxzv')).toEqual([]);
  });

  test('only common words find nothing', () => {
    expect(en('the thing on my bike')).toEqual([]);
    expect(it('la cosa sulla mia bici')).toEqual([]);
  });

  test('partial words work while typing', () => {
    expect(ids(en('casse'))).toContain('cassette');
    expect(ids(it('guarn'))).toContain('crankset');
  });

  test('accents and apostrophes are ignored', () => {
    expect(ids(it('camera d’aria'))[0]).toBe('inner-tube');
    expect(ids(fr('cle a pedales'))[0]).toBe('pedal-wrench');
    expect(ids(es('pinon'))).toContain('cassette');
  });

  test('language-specific folding and plural stems work', () => {
    expect(ids(de('Grosse'))).toEqual(ids(de('Größe')));
    expect(ids(fr('clé'))).toContain('pedal-wrench');
    expect(ids(fr('clés'))).toContain('torx-keys');
    expect(
      ids(es('ejes'))
        .slice(0, 3)
        .some((id) => id === 'thru-axle' || id === 'bottom-bracket'),
    ).toBe(true);
    expect(ids(it('dischi'))[0]).toBe('disc-rotor');
    expect(ids(it('raggi'))[0]).toBe('spokes');
  });

  test('repeated words in a phrase do not cause false exact matches', () => {
    const mini = createSearch(
      [
        {
          id: 'dup',
          kind: 'part',
          href: '',
          name: 'Bell',
          aliases: [],
          summary: '',
          terms: ['ding ding'],
          body: '',
          otherNames: [],
          art: '',
        },
        {
          id: 'exact',
          kind: 'tool',
          href: '',
          name: 'Ding foo',
          aliases: [],
          summary: '',
          terms: [],
          body: '',
          otherNames: [],
          art: '',
        },
      ],
      'en',
    );
    expect(mini('ding foo')[0]!.id).toBe('exact');
  });

  test('a match on another name is shown', () => {
    expect(en('brifter')[0]!.matchedAlias).toContain('Brifter');
    expect(en('derailleur')[0]!.matchedAlias).toBeUndefined();
  });

  test('strong matches show another name, and weak ones do not', () => {
    expect(it('pipa')[0]!.matchedAlias).toBe('Pipa');
    expect(
      it('rotelline vicino alla catena')
        .slice(1)
        .every((hit) => !hit.matchedAlias),
    ).toBe(true);
  });

  test('results are capped', () => {
    expect(en('chain wheel brake tire').length).toBeLessThanOrEqual(8);
  });
});

test('every part, tool and guide has search phrases in every language, with no leftovers', () => {
  const table = terms as Record<string, Record<string, string[]>>;
  const known = [...parts, ...tools, ...guides].map((item) => item.id);
  expect(Object.keys(table).toSorted()).toEqual(known.toSorted());
  for (const id of known) for (const lang of locales) expect(table[id]![lang]!.length).toBeGreaterThan(0);
});

describe('every language', () => {
  for (const lang of locales) {
    const run = createSearch(searchDocuments(lang), lang);
    test(`${lang}: a part, tool or guide is found by its own name`, () => {
      const missed = [...parts, ...tools]
        .filter((item) => !ids(run(item.text[lang].name)).slice(0, 3).includes(item.id))
        .map((item) => item.text[lang].name);
      const missedGuides = guides
        .filter((guide) => !ids(run(guide.text[lang].title)).slice(0, 3).includes(guide.id))
        .map((guide) => guide.text[lang].title);
      expect([...missed, ...missedGuides]).toEqual([]);
    });

    test(`${lang}: nonsense finds nothing`, () => {
      expect(run('qwxzv')).toEqual([]);
    });
  }
});
