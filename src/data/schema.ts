import { z } from 'zod';
import { locales } from '../i18n/locales';

export const areaIds = ['frame', 'suspension', 'cockpit', 'drivetrain', 'brakes', 'wheels', 'accessories'] as const;
export const bikeIds = ['road', 'city', 'mountain'] as const;
export type BikeId = (typeof bikeIds)[number];
export type AreaId = (typeof areaIds)[number];

const partText = z.strictObject({
  name: z.string().min(1),
  /** Other names people use: shop terms, brand terms and slang. */
  aliases: z.array(z.string().min(1)),
  summary: z.string().min(1),
  role: z.string().min(1),
  location: z.string().min(1),
  wear: z.string().min(1),
});
export type PartText = z.infer<typeof partText>;

export const partSchema = z.strictObject({
  id: z.string().regex(/^[a-z]+(-[a-z]+)*$/),
  related: z.array(z.string()).min(1),
  tools: z.array(z.string()).default([]),
  // Every locale is required, so a missing translation fails the build.
  text: z.strictObject(
    Object.fromEntries(locales.map((l) => [l, partText])) as Record<(typeof locales)[number], typeof partText>,
  ),
});
export type Part = z.infer<typeof partSchema>;

const toolText = z.strictObject({
  name: z.string().min(1),
  aliases: z.array(z.string().min(1)),
  summary: z.string().min(1),
  use: z.string().min(1),
  tip: z.string().min(1),
});

export const toolLevels = ['essential', 'useful', 'specialist', 'supply'] as const;
export type ToolLevel = (typeof toolLevels)[number];

export const toolSchema = z.strictObject({
  id: z.string().regex(/^[a-z]+(-[a-z]+)*$/),
  level: z.enum(toolLevels),
  /** True for tools that help with every job, so parts do not list them. */
  general: z.boolean().default(false),
  text: z.strictObject(
    Object.fromEntries(locales.map((l) => [l, toolText])) as Record<(typeof locales)[number], typeof toolText>,
  ),
});
export type Tool = z.infer<typeof toolSchema>;

const guideText = z.strictObject({
  title: z.string().min(1),
  summary: z.string().min(1),
  /** Used to build a link to a video search, so no specific video can go missing. */
  videoQuery: z.string().min(1),
  steps: z.array(z.strictObject({ title: z.string().min(1), body: z.string().min(1) })).min(1),
});

const guideFigure = z.discriminatedUnion('type', [
  z.strictObject({ type: z.literal('scene'), scene: z.string(), parts: z.array(z.string()).min(1) }),
  z.strictObject({ type: z.literal('tool'), id: z.string() }),
  z.strictObject({ type: z.literal('art'), id: z.string() }),
]);
export type GuideFigure = z.infer<typeof guideFigure>;

export const guideLevels = ['easy', 'medium', 'hard'] as const;

export const guideSchema = z.strictObject({
  id: z.string().regex(/^[a-z]+(-[a-z]+)*$/),
  difficulty: z.enum(guideLevels),
  minutes: z.number().int().positive(),
  /** Which bikes this repair applies to, and the area it is listed under. */
  bikes: z.array(z.enum(bikeIds)).min(1),
  topic: z.enum(areaIds),
  /** Not proper tools, but useful for this job, each with the reason why. */
  supplies: z.array(
    z.strictObject({
      id: z.string(),
      why: z.strictObject(
        Object.fromEntries(locales.map((l) => [l, z.string().min(1)])) as Record<(typeof locales)[number], z.ZodString>,
      ),
    }),
  ),
  /** The drawing shown on the guide's card and in search results. */
  cover: z.string(),
  parts: z.array(z.string()).min(1),
  tools: z.array(z.string()).min(1),
  steps: z.array(z.strictObject({ figure: guideFigure })).min(1),
  text: z.strictObject(
    Object.fromEntries(locales.map((l) => [l, guideText])) as Record<(typeof locales)[number], typeof guideText>,
  ),
});
export type Guide = z.infer<typeof guideSchema>;

const orderingChecks = z.array(z.strictObject({ name: z.string().min(1), how: z.string().min(1) })).min(1);

/** What to check before buying a replacement part, with an optional measuring drawing. */
export const orderingSchema = z.strictObject({
  art: z.string().optional(),
  ...(Object.fromEntries(locales.map((l) => [l, orderingChecks])) as Record<
    (typeof locales)[number],
    typeof orderingChecks
  >),
});
export type Ordering = z.infer<typeof orderingSchema>;
