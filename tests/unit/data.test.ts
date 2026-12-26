import { describe, expect, test } from 'bun:test';
import { FAR_SIDE_PARTS, HIDDEN_PARTS, allSceneIds, bikeSceneId, sceneFor } from '../../src/art/scenes';
import { guideArt } from '../../src/art/guides';
import { measureArt } from '../../src/art/measure';
import { toolArt } from '../../src/art/tools';
import {
  getPart,
  guides,
  parts,
  partsUsingTool,
  bikeOrder,
  bikeParts,
  bikes,
  ordering,
  tools,
} from '../../src/data/catalog';
import { existsSync } from 'node:fs';
import { strings } from '../../src/i18n';
import { locales } from '../../src/i18n/locales';

const ids = new Set(parts.map((p) => p.id));

describe('parts catalogue', () => {
  test('part ids are unique', () => {
    expect(ids.size).toBe(parts.length);
  });

  test('related parts exist, are not self-references and differ', () => {
    for (const part of parts) {
      expect(part.related).not.toContain(part.id);
      expect(new Set(part.related).size).toBe(part.related.length);
      for (const id of part.related) expect(ids.has(id)).toBe(true);
    }
  });

  test('every part is on at least one bike, and only once on each', () => {
    expect(new Set(bikeOrder.flatMap(bikeParts))).toEqual(ids);
    for (const bike of bikeOrder) expect(new Set(bikeParts(bike)).size).toBe(bikeParts(bike).length);
  });

  test('locales give a part different text, so no copy was left untranslated', () => {
    for (const part of parts) {
      const [first, ...others] = locales.map((l) => part.text[l]);
      for (const other of others) {
        expect(other!.role).not.toBe(first!.role);
        expect(other!.wear).not.toBe(first!.wear);
      }
    }
  });

  test('interface strings exist in every locale', () => {
    const keys = Object.keys(strings.en).toSorted();
    for (const l of locales) expect(Object.keys(strings[l]).toSorted()).toEqual(keys);
  });

  test('parts noted as hidden or on the far side exist', () => {
    for (const id of [...FAR_SIDE_PARTS, ...HIDDEN_PARTS]) expect(getPart(id)).toBeDefined();
  });
});

describe('diagrams', () => {
  for (const bike of bikeOrder) {
    test(`${bike}: every part is drawn and numbered on the whole bike`, () => {
      const scene = sceneFor(bikeSceneId(bike));
      expect(new Set(scene.items.map((i) => i.part))).toEqual(new Set(bikeParts(bike)));
      expect(new Set(scene.pins.map((p) => p.part))).toEqual(new Set(bikeParts(bike)));
      expect(scene.whole).toBe(true);
    });

    test(`${bike}: each area's views draw and number all of its parts, and nothing else is numbered`, () => {
      for (const area of bikes[bike]) {
        for (const exploded of [false, true]) {
          const scene = sceneFor(bikeSceneId(bike, area.id, exploded));
          const drawn = new Set(scene.items.map((i) => i.part));
          for (const id of area.parts) expect(drawn.has(id)).toBe(true);
          expect(scene.pins.map((p) => p.part).toSorted()).toEqual(area.parts.toSorted());
        }
      }
    });
  }

  test('scenes only reference known parts, and numbers stay inside the drawing', () => {
    for (const sceneId of allSceneIds) {
      const scene = sceneFor(sceneId);
      const [x, y, w, h] = scene.viewBox;
      const pinR = w * 0.0135;
      for (const item of scene.items) expect(ids.has(item.part)).toBe(true);
      for (const pin of scene.pins) {
        expect(pin.at[0] - pinR).toBeGreaterThanOrEqual(x);
        expect(pin.at[0] + pinR).toBeLessThanOrEqual(x + w);
        expect(pin.at[1] - pinR).toBeGreaterThanOrEqual(y);
        expect(pin.at[1] + pinR).toBeLessThanOrEqual(y + h);
      }
    }
  });
});

describe('tools', () => {
  const toolIds = new Set(tools.map((t) => t.id));

  test('tool ids are unique, and every tool has a drawing', () => {
    expect(toolIds.size).toBe(tools.length);
    expect(new Set(Object.keys(toolArt))).toEqual(toolIds);
  });

  test('parts only list tools that exist, without repeats', () => {
    for (const part of parts) {
      expect(new Set(part.tools).size).toBe(part.tools.length);
      for (const id of part.tools) expect(toolIds.has(id)).toBe(true);
    }
  });

  test('each tool is used on a part, unless it is for every job', () => {
    for (const tool of tools) expect(partsUsingTool(tool.id).length > 0).toBe(!tool.general);
  });

  test('locales give a tool different text', () => {
    for (const tool of tools) {
      const [first, ...others] = locales.map((l) => tool.text[l]);
      for (const other of others) expect(other!.use).not.toBe(first!.use);
    }
  });
});

describe('guides', () => {
  const toolIds = new Set(tools.map((t) => t.id));
  const artIds = new Set(Object.keys(guideArt));

  test('guide ids are unique, and they reference real parts and tools', () => {
    expect(new Set(guides.map((g) => g.id)).size).toBe(guides.length);
    for (const guide of guides) {
      for (const id of guide.parts) expect(ids.has(id)).toBe(true);
      for (const id of guide.tools) expect(toolIds.has(id)).toBe(true);
      expect(artIds.has(guide.cover)).toBe(true);
    }
  });

  test('every language has the same number of steps as there are figures', () => {
    for (const guide of guides) {
      for (const l of locales) expect(guide.text[l].steps.length).toBe(guide.steps.length);
    }
  });

  test('every step figure exists, and scene figures draw the parts they highlight', () => {
    for (const guide of guides) {
      for (const { figure } of guide.steps) {
        if (figure.type === 'art') expect(artIds.has(figure.id)).toBe(true);
        if (figure.type === 'tool') expect(toolIds.has(figure.id)).toBe(true);
        if (figure.type === 'scene') {
          expect(allSceneIds).toContain(figure.scene);
          const drawn = sceneFor(figure.scene).items.map((i) => i.part);
          for (const id of figure.parts) expect(drawn).toContain(id);
        }
      }
    }
  });

  test('every step drawing is used, and a step only differs between languages in its words', () => {
    const used = new Set(guides.flatMap((g) => g.steps.flatMap((s) => (s.figure.type === 'art' ? [s.figure.id] : []))));
    expect(used).toEqual(artIds);
    for (const guide of guides) {
      const [first, ...others] = locales.map((l) => guide.text[l]);
      for (const other of others) {
        expect(other!.title).not.toBe(first!.title);
        for (let i = 0; i < first!.steps.length; i++) {
          expect(other!.steps[i]!.title).not.toBe(first!.steps[i]!.title);
          expect(other!.steps[i]!.body).not.toBe(first!.steps[i]!.body);
        }
      }
    }
  });

  test('each guide has a real bike, and its supplies are supplies', () => {
    for (const guide of guides) {
      for (const bike of guide.bikes) expect(bikeOrder).toContain(bike);
      for (const { id } of guide.supplies) expect(tools.find((t) => t.id === id)?.level).toBe('supply');
    }
  });

  test('every supply is recommended by at least one guide', () => {
    for (const tool of tools.filter((t) => t.level === 'supply')) {
      expect(guides.some((g) => g.supplies.some((s) => s.id === tool.id))).toBe(true);
    }
  });

  test('a guide only uses drawings that show its bikes, and its parts exist on them', () => {
    for (const guide of guides) {
      const onItsBikes = new Set(guide.bikes.flatMap(bikeParts));
      expect(guide.parts.every((id) => onItsBikes.has(id))).toBe(true);
      for (const bike of guide.bikes) {
        const here = new Set(bikeParts(bike));
        expect(guide.parts.some((id) => here.has(id))).toBe(true);
      }
      for (const step of guide.steps) {
        if (step.figure.type !== 'scene') continue;
        const sc = step.figure.scene;
        const bike = sc.startsWith('city:') ? 'city' : sc.startsWith('mountain:') ? 'mountain' : 'road';
        expect(guide.bikes).toContain(bike);
      }
    }
  });
});

describe('ordering help', () => {
  test('every part has it, and there are no leftovers', () => {
    expect(new Set(Object.keys(ordering))).toEqual(ids);
  });

  test('each language has the same checks, translated', () => {
    for (const entry of Object.values(ordering)) {
      const counts = locales.map((l) => entry[l].length);
      expect(new Set(counts).size).toBe(1);
      expect(counts[0]).toBeGreaterThan(0);
      const [first, ...others] = locales.map((l) => entry[l]);
      for (const other of others) {
        expect(other![0]!.how).not.toBe(first![0]!.how);
      }
    }
  });

  test('every measuring drawing exists and is used', () => {
    const used = new Set(Object.values(ordering).flatMap((e) => (e.art ? [e.art] : [])));
    expect(used).toEqual(new Set(Object.keys(measureArt)));
  });

  test('ordering advice is no longer mixed into signs of wear', () => {
    for (const part of parts) {
      expect(part.text.en.wear).not.toMatch(/order/i);
      expect(part.text.it.wear).not.toMatch(/ordin/i);
      expect(part.text.fr.wear).not.toMatch(/\bcommand/i);
      expect(part.text.de.wear).not.toMatch(/\bbestell/i);
      expect(part.text.es.wear).not.toMatch(/\b(pedir|pedido)\b/i);
    }
  });
});

test('every part, tool and guide has a social preview in every language', () => {
  const names = [
    ...parts.map((p) => `parts-${p.id}`),
    ...tools.map((t) => `tools-${t.id}`),
    ...guides.map((g) => `guides-${g.id}`),
    ...bikeOrder.map((b) => `bike-${b}`),
    'tools',
    'guides',
  ];
  for (const lang of locales) {
    for (const name of names) expect(existsSync(`public/previews/${lang}/${name}.png`)).toBe(true);
  }
});
