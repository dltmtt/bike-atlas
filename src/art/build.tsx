import type { ReactNode } from 'react';
import type { Scene, SceneItem, ScenePin } from './types';

type Box = [number, number, number, number];
type Point = [number, number];

/** A number's position, and optionally the point its leader touches, if not the part's usual anchor. */
export type PinPlace = [number, number] | [number, number, number, number];

function placePins(places: Record<string, PinPlace>, anchors: Record<string, Point>, parts: string[]): ScenePin[] {
  return parts.map((part) => {
    const [x, y, toX, toY] = places[part]!;
    return { part, at: [x, y], to: toX === undefined ? anchors[part]! : [toX, toY!] };
  });
}

export interface AreaSpec {
  id: string;
  parts: string[];
  zoom: Box;
  exploded: Box;
  zoomPins: Record<string, PinPlace>;
  explodedPins?: Record<string, PinPlace>;
  /** How far each part moves apart in the exploded view. Parts not listed stay where they are. */
  moves: Record<string, Point>;
  /** Replaces a part's drawing in the exploded view, such as to add its hidden steerer tube. */
  explodedNodes?: Record<string, ReactNode>;
  /** Parts laid out on their own, with no guide line back to where they belong on the bike. */
  detached?: string[];
}

export interface BikeSpec {
  id: string;
  whole: Box;
  wholePins: Record<string, PinPlace>;
  items: SceneItem[];
  anchors: Record<string, Point>;
  areas: AreaSpec[];
  /** Areas that reuse another bike's exploded drawing, because the parts look the same. */
  sharedExploded?: Record<string, Scene>;
}

/** Makes every view of a bike from one description: the whole bike, and two views of each area. */
export function buildScenes(spec: BikeSpec): Record<string, Scene> {
  const allParts = spec.areas.flatMap((a) => a.parts);
  const scenes: Record<string, Scene> = {
    [spec.id]: {
      id: spec.id,
      whole: true,
      viewBox: spec.whole,
      items: spec.items,
      pins: placePins(spec.wholePins, spec.anchors, allParts),
    },
  };
  for (const area of spec.areas) {
    scenes[`${spec.id}:${area.id}`] = {
      id: `${spec.id}:${area.id}`,
      viewBox: area.zoom,
      items: spec.items,
      focus: area.parts,
      pins: placePins(area.zoomPins, spec.anchors, area.parts),
    };
    const shared = spec.sharedExploded?.[area.id];
    if (shared) {
      scenes[`${spec.id}:${area.id}:exploded`] = {
        ...shared,
        id: `${spec.id}:${area.id}:exploded`,
        items: shared.items.filter((item) => area.parts.includes(item.part)),
        pins: shared.pins.filter((pin) => area.parts.includes(pin.part)),
      };
      continue;
    }
    const movedAnchors: Record<string, Point> = {};
    const guides: string[] = [];
    const items: SceneItem[] = area.parts.map((part) => {
      const [dx, dy] = area.moves[part] ?? [0, 0];
      const [ax, ay] = spec.anchors[part]!;
      movedAnchors[part] = [ax + dx, ay + dy];
      if ((dx || dy) && !area.detached?.includes(part)) guides.push(`M${ax} ${ay}L${ax + dx} ${ay + dy}`);
      // The last drawing of a part is used, which is always a complete, unobstructed one.
      const node = area.explodedNodes?.[part] ?? spec.items.findLast((i) => i.part === part)!.node;
      const moved = <g transform={`translate(${dx} ${dy})`}>{node}</g>;
      return dx || dy ? { part, node: moved, from: [-dx, -dy] as Point } : { part, node: moved };
    });
    scenes[`${spec.id}:${area.id}:exploded`] = {
      id: `${spec.id}:${area.id}:exploded`,
      viewBox: area.exploded,
      items,
      guides: guides.join(''),
      pins: placePins(area.explodedPins!, movedAnchors, area.parts),
    };
  }
  return scenes;
}
