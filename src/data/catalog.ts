import { z } from 'zod';
import {
  areaIds,
  bikeIds,
  guideSchema,
  orderingSchema,
  partSchema,
  toolSchema,
  type AreaId,
  type Guide,
  type Part,
  type Tool,
  type BikeId,
} from './schema';
import guideData from './guides.json';
import orderingData from './ordering.json';
import toolData from './tools.json';
import frame from './parts/frame.json';
import cockpit from './parts/cockpit.json';
import drivetrain from './parts/drivetrain.json';
import brakes from './parts/brakes.json';
import wheels from './parts/wheels.json';
import extras from './parts/extras.json';

export const parts: Part[] = z
  .array(partSchema)
  .parse([...frame, ...cockpit, ...drivetrain, ...brakes, ...wheels, ...extras]);
const byId = new Map(parts.map((p) => [p.id, p]));

export function getPart(id: string): Part {
  const part = byId.get(id);
  if (!part) throw new Error(`Unknown part: ${id}`);
  return part;
}

export const tools: Tool[] = z.array(toolSchema).parse(toolData);
const toolById = new Map(tools.map((t) => [t.id, t]));

export function getTool(id: string): Tool {
  const tool = toolById.get(id);
  if (!tool) throw new Error(`Unknown tool: ${id}`);
  return tool;
}

/** Parts list their tools; this gives the same relationship from the tool's side. */
export const partsUsingTool = (toolId: string) => parts.filter((p) => p.tools.includes(toolId));

export const guides: Guide[] = z.array(guideSchema).parse(guideData);
const guideById = new Map(guides.map((g) => [g.id, g]));

export function getGuide(id: string): Guide {
  const guide = guideById.get(id);
  if (!guide) throw new Error(`Unknown guide: ${id}`);
  return guide;
}

export const guidesForPart = (partId: string) => guides.filter((g) => g.parts.includes(partId));
export const guidesForTool = (toolId: string) =>
  guides.filter((g) => g.tools.includes(toolId) || g.supplies.some((supply) => supply.id === toolId));

export const ordering = z.record(z.string(), orderingSchema).parse(orderingData);

export interface BikeArea {
  id: AreaId;
  parts: string[];
}

const wheelParts = ['tire', 'inner-tube', 'valve', 'rim-tape', 'rim', 'spokes', 'spoke-nipples', 'hub', 'thru-axle'];

/** The order of parts here sets the numbers on each bike's drawings. */
export const bikes: Record<BikeId, BikeArea[]> = {
  road: [
    { id: 'frame', parts: ['frame', 'fork', 'headset', 'seatpost', 'seatpost-clamp', 'saddle', 'bottle-cage'] },
    { id: 'cockpit', parts: ['stem', 'handlebar', 'bar-tape', 'shift-brake-lever'] },
    {
      id: 'drivetrain',
      parts: [
        'pedals',
        'crankset',
        'chainrings',
        'bottom-bracket',
        'chain',
        'cassette',
        'front-derailleur',
        'rear-derailleur',
        'jockey-wheels',
        'barrel-adjuster',
        'derailleur-hanger',
        'shift-cable',
      ],
    },
    { id: 'brakes', parts: ['disc-rotor', 'brake-caliper', 'brake-pads', 'brake-line'] },
    { id: 'wheels', parts: wheelParts },
    { id: 'accessories', parts: ['mudguards', 'lights', 'bell', 'dynamo-hub'] },
  ],
  city: [
    { id: 'frame', parts: ['frame', 'fork', 'headset', 'seatpost', 'seatpost-clamp', 'saddle', 'bottle-cage'] },
    { id: 'cockpit', parts: ['stem', 'handlebar', 'grips', 'brake-lever', 'shifter', 'barrel-adjuster'] },
    {
      id: 'drivetrain',
      parts: ['pedals', 'crankset', 'chainrings', 'bottom-bracket', 'chain', 'hub-gear', 'shift-cable'],
    },
    { id: 'brakes', parts: ['rim-brake', 'rim-brake-pads', 'brake-line'] },
    { id: 'wheels', parts: wheelParts },
    { id: 'accessories', parts: ['mudguards', 'rack', 'kickstand', 'chain-guard', 'lights', 'bell', 'dynamo-hub'] },
  ],
  mountain: [
    { id: 'frame', parts: ['frame', 'headset', 'dropper-post', 'seatpost-clamp', 'saddle', 'bottle-cage'] },
    { id: 'suspension', parts: ['suspension-fork', 'rear-shock'] },
    { id: 'cockpit', parts: ['stem', 'handlebar', 'grips', 'brake-lever', 'shifter'] },
    {
      id: 'drivetrain',
      parts: [
        'pedals',
        'crankset',
        'chainrings',
        'bottom-bracket',
        'chain',
        'cassette',
        'rear-derailleur',
        'jockey-wheels',
        'barrel-adjuster',
        'derailleur-hanger',
        'shift-cable',
      ],
    },
    { id: 'brakes', parts: ['disc-rotor', 'brake-caliper', 'brake-pads', 'brake-line'] },
    { id: 'wheels', parts: wheelParts },
    { id: 'accessories', parts: ['mudguards', 'lights', 'bell', 'dynamo-hub'] },
  ],
};

export const bikeOrder = bikeIds;
export const bikeParts = (bike: BikeId) => bikes[bike].flatMap((a) => a.parts);
export const partNumber = (bike: BikeId, id: string) => bikeParts(bike).indexOf(id) + 1;
export const areaOfPart = (bike: BikeId, id: string) => bikes[bike].find((a) => a.parts.includes(id))!.id;
export const bikesWithPart = (id: string) => bikeOrder.filter((bike) => bikeParts(bike).includes(id));
/** Every part once, in the order of the first bike that has it. */
export const allPartOrder = [...new Set(bikeOrder.flatMap(bikeParts))];
export { areaIds };
