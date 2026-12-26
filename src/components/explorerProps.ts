import {
  allPartOrder,
  areaOfPart,
  bikeOrder,
  bikeParts,
  bikes,
  getPart,
  getTool,
  guidesForPart,
  partNumber,
} from '../data/catalog';
import type { BikeId } from '../data/schema';
import { areaHref, areaNames, bikeHref, guideHref, partHref, strings, toolHref, type Locale } from '../i18n';
import type { BikeSwitch, ExplorerGroup, ExplorerLabels, ExplorerPart } from './Explorer';

/** Builds the data the explorer needs, keeping page bundles small. */
export function explorerPart(lang: Locale, bike: BikeId, id: string): ExplorerPart {
  const part = getPart(id);
  const text = part.text[lang];
  return {
    id,
    n: partNumber(bike, id),
    name: text.name,
    href: partHref(lang, id),
    aliases: text.aliases,
    summary: text.summary,
    area: areaOfPart(bike, id),
    tools: part.tools.map((t) => ({ name: getTool(t).text[lang].name, href: toolHref(lang, t) })),
    guides: guidesForPart(id)
      .filter((g) => g.bikes.includes(bike))
      .map((g) => ({ name: g.text[lang].title, href: guideHref(lang, g.id) })),
  };
}

export const allExplorerParts = (lang: Locale, bike: BikeId) =>
  bikeParts(bike).map((id) => explorerPart(lang, bike, id));

export const explorerGroups = (lang: Locale, bike: BikeId, only?: string): ExplorerGroup[] =>
  bikes[bike]
    .filter((a) => !only || a.id === only)
    .map((a) => ({ id: a.id, name: areaNames[lang][a.id]!, href: areaHref(lang, bike, a.id), parts: a.parts }));

/** Parts on other bikes only, named so the explorer can explain why one is missing. */
export function missingParts(lang: Locale, bike: BikeId) {
  const here = new Set(bikeParts(bike));
  return Object.fromEntries(
    allPartOrder
      .filter((id) => !here.has(id))
      .map((id) => [id, { name: getPart(id).text[lang].name, href: partHref(lang, id) }]),
  );
}

/** The previous and next bike, staying in the same area when the other bike has it. */
export function bikeSwitch(lang: Locale, bike: BikeId, area?: string, exploded = false): BikeSwitch {
  const t = strings[lang];
  const i = bikeOrder.indexOf(bike);
  const target = (other: BikeId) => ({
    name: t.bikes[other].name,
    href:
      area && bikes[other].some((a) => a.id === area) ? areaHref(lang, other, area, exploded) : bikeHref(lang, other),
  });
  const count = bikeOrder.length;
  return {
    name: t.bikes[bike].name,
    position: `${i + 1} / ${count}`,
    prev: target(bikeOrder[(i + count - 1) % count]!),
    next: target(bikeOrder[(i + 1) % count]!),
  };
}

export function explorerLabels(lang: Locale): ExplorerLabels {
  const t = strings[lang];
  return {
    plate: t.plate,
    diagramLabel: t.diagramLabel,
    panelEmptyTitle: t.panelEmptyTitle,
    panelEmptyBody: t.panelEmptyBody,
    openPart: t.openPart,
    clearSelection: t.clearSelection,
    alsoCalled: t.alsoCalled,
    farSideNote: t.farSideNote,
    hiddenNote: t.hiddenNote,
    partsHeading: t.partsHeading,
    viewLabel: t.viewLabel,
    inPlace: t.inPlace,
    exploded: t.exploded,
    closeSheet: t.closeSheet,
    toolsNeeded: t.toolsNeeded,
    guidesForItem: t.guidesForItem,
    orderLink: t.orderLink,
    bikeSwitch: t.bikeSwitch,
    previousBike: t.previousBike,
    nextBike: t.nextBike,
    notOnBike: t.notOnBike,
    notOnBikeBody: t.notOnBikeBody,
  };
}
