import { z } from 'zod';
import { CEFR_LEVELS } from '../constants';

/**
 * Themed areas along the street (zoo, farm, restaurant, supermarket). Their learning content lives in
 * packages/quests/content/areas/<id>.yaml (English, the source) and translations in
 * packages/quests/content/areas/i18n/<lang>.json (generated, see apps/api/scripts/i18n-translate.ts).
 */
export const AREA_IDS = ['zoo', 'farm', 'restaurant', 'supermarket', 'home', 'school', 'clothes', 'cinema', 'station', 'hospital', 'hotel', 'sports', 'career'] as const;
export type AreaId = (typeof AREA_IDS)[number];

/**
 * Names and looks of every area, shared by the game, the API and the admin site. Where an area sits on the
 * map is in apps/web/src/world/areas.ts.
 */
export const AREA_INFO: Record<AreaId, { icon: string; name: string; short: string; color: string; level: string; topic: string }> = {
  zoo: { icon: '🦁', name: 'Sunny Hills Zoo', short: 'Zoo', color: '#f2a93b', level: 'A1–B1', topic: 'Animals' },
  farm: { icon: '🐄', name: 'Green Valley Farm', short: 'Farm', color: '#8bc34a', level: 'A1–B1', topic: 'Farm, plants and food' },
  supermarket: { icon: '🛒', name: 'FreshWay Supermarket', short: 'Supermarket', color: '#38b2ac', level: 'A1–A2', topic: 'Shopping and groceries' },
  restaurant: { icon: '🍽️', name: 'The Grand Garden Restaurant', short: 'Restaurant', color: '#e05f5f', level: 'A2–B1', topic: 'Food and ordering' },
  home: { icon: '🏠', name: 'Cozy Home', short: 'Home', color: '#f08a5d', level: 'A1', topic: 'Home, furniture and daily routine' },
  school: { icon: '🏫', name: 'Maple School', short: 'School', color: '#5b8def', level: 'A1–A2', topic: 'School, subjects and the classroom' },
  clothes: { icon: '👕', name: 'Style Corner', short: 'Clothes', color: '#d16ba5', level: 'A1–A2', topic: 'Clothes, colours and sizes' },
  cinema: { icon: '🎬', name: 'Star Cinema & Library', short: 'Cinema', color: '#7e57c2', level: 'A2–B2', topic: 'Films, books and opinions' },
  station: { icon: '🚉', name: 'Central Station', short: 'Station', color: '#607d8b', level: 'A2', topic: 'Trains, tickets and travel' },
  hospital: { icon: '💊', name: 'City Hospital', short: 'Hospital', color: '#26a69a', level: 'A2–B1', topic: 'Body, illness and medicine' },
  hotel: { icon: '🏨', name: 'Riverside Hotel', short: 'Hotel', color: '#c0a062', level: 'A2–B1', topic: 'Hotels and booking' },
  sports: { icon: '⚽', name: 'Sunny Sports Park', short: 'Sports', color: '#43a047', level: 'A1–B1', topic: 'Sports and hobbies' },
  career: { icon: '💼', name: 'Bright Future Career Centre', short: 'Careers', color: '#3f51b5', level: 'A2–B1', topic: 'Jobs and work: IT' },
};
export const AreaIdSchema = z.enum(AREA_IDS);

export const AreaSentenceSchema = z.object({ en: z.string(), level: z.enum(CEFR_LEVELS).default('A1') });

export const AreaItemSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  /** The English word or phrase, singular. */
  en: z.string(),
  plural: z.string().optional(),
  icon: z.string().describe('Emoji used as the picture in cards and quizzes'),
  pos: z.enum(['noun', 'verb', 'adjective', 'phrase']).default('noun'),
  category: z.string(),
  /** Countable unit for groceries: "a carton of", "a bunch of"… */
  unit: z.string().optional(),
  /** Price in dollars (menu, groceries, farm market). */
  price: z.number().optional(),
  sentences: z.array(AreaSentenceSchema).min(1).max(4),
  fact: z.string().optional(),
  /** Extra notes: menu description ("grilled, with fries"), sound ("moo"), how to count… */
  note: z.string().optional(),
  /** Menu dishes: allergens ("milk", "nuts", "gluten"…), in English. */
  allergens: z.array(z.string()).optional(),
  /** Taken out of the game in the admin site (kept for later). */
  hidden: z.boolean().optional(),
});
export type AreaItem = z.infer<typeof AreaItemSchema>;

export const AreaPhraseSchema = z.object({ en: z.string(), level: z.enum(CEFR_LEVELS).default('A1'), group: z.string() });

/** A hand-written area quiz question: 4 options, `answer` = index of the right one. */
export const AreaQuizQuestionSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  question: z.string().min(1),
  options: z.array(z.string().min(1)).length(4),
  answer: z.number().int().min(0).max(3),
  level: z.enum(CEFR_LEVELS).default('A1'),
});
export type AreaQuizQuestion = z.infer<typeof AreaQuizQuestionSchema>;

export const AreaContentSchema = z.object({
  id: AreaIdSchema,
  title: z.string(),
  intro: z.string(),
  categories: z.array(z.object({ id: z.string(), label: z.string() })),
  /** Phrase groups shown in order ("Ordering", "Paying"…). */
  groups: z.array(z.object({ id: z.string(), label: z.string() })).default([]),
  items: z.array(AreaItemSchema),
  phrases: z.array(AreaPhraseSchema).default([]),
  /** Hand-written quiz questions, mixed into the generated ones. */
  quiz: z.array(AreaQuizQuestionSchema).default([]),
});
export type AreaContent = z.infer<typeof AreaContentSchema>;

/** Translation of the learner-facing strings of one area, in one language (keys: see areaTrKeys). */
export type AreaTranslations = Record<string, string>;

/** Every translatable string of an area with a stable key, e.g. "zoo.item.lion.en", "zoo.item.lion.s0". */
export function areaTrKeys(a: AreaContent): Record<string, string> {
  const out: Record<string, string> = { [`${a.id}.title`]: a.title, [`${a.id}.intro`]: a.intro };
  for (const c of a.categories) out[`${a.id}.cat.${c.id}`] = c.label;
  for (const g of a.groups) out[`${a.id}.group.${g.id}`] = g.label;
  for (const it of a.items) {
    out[`${a.id}.item.${it.id}.en`] = it.en;
    it.sentences.forEach((s, i) => (out[`${a.id}.item.${it.id}.s${i}`] = s.en));
    if (it.fact) out[`${a.id}.item.${it.id}.fact`] = it.fact;
    if (it.note) out[`${a.id}.item.${it.id}.note`] = it.note;
  }
  a.phrases.forEach((p, i) => (out[`${a.id}.phrase.${i}`] = p.en));
  return out;
}

/** What GET /areas/:id?lang= returns: the English content plus translations (`tr`, '' when missing) and US IPA. */
export interface AreaItemDto extends AreaItem {
  ipa: string;
  tr: { meaning: string; sentences: string[]; fact: string; note: string };
}
export interface AreaContentDto extends Omit<AreaContent, 'items' | 'phrases'> {
  lang: string;
  titleTr: string;
  introTr: string;
  categoryTr: Record<string, string>;
  groupTr: Record<string, string>;
  items: AreaItemDto[];
  phrases: (z.infer<typeof AreaPhraseSchema> & { tr: string })[];
}
