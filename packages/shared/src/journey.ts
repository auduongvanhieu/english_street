import type { AreaId } from './schemas/area';

/**
 * "Journey": the quest system that walks players through the whole game (plans/english-street-quest-journey.md).
 *  - main: 12 chapters given by Priya at Tourist Info, one after the other;
 *  - area: 3 tasks per area — all done = that area's stamp in the passport;
 *  - daily: a listening and a shadowing lesson + 2 small tasks a day picked from DAILY_POOL;
 *  - career: after registering for a job at the Career Centre (career_register), that job's tasks.
 * Progress is counted by the API from game events (server events, and the client events it accepts); the texts
 * live in the web app (journeyText.ts) so they go through the translations.
 */
export interface JourneyGoal {
  /** event name(s) that count */
  event: string | string[];
  /** props the event must have: a value, a list of allowed values, or a prefix ending in * */
  where?: Record<string, string | number | boolean | (string | number)[]>;
  /** how many times (default 1) */
  count?: number;
  /** special goal: number of passport stamps */
  stamps?: number;
  /** other events that count too, each with its own props (same count) */
  or?: Omit<JourneyGoal, 'count' | 'stamps' | 'or'>[];
}
/** Where "Take me there" goes. */
export type JourneyGuide = { npc: string } | { area: AreaId } | { place: 'river' | 'ferry' | 'fishing' | 'kitchen' | 'kiosk' | 'library' } | { open: 'listen' | 'shadow' };
export interface JourneyStep {
  id: string;
  kind: 'main' | 'area' | 'daily' | 'story' | 'bonus' | 'career';
  area?: AreaId | 'river';
  /** career steps: the job they belong to */
  job?: CareerId;
  goal: JourneyGoal;
  reward: { xp: number; coins: number };
  guide?: JourneyGuide;
}

const R = (xp: number, coins: number) => ({ xp, coins });
const PLAY = ['football', 'hoops', 'race', 'coach'];

export const MAIN_STEPS: JourneyStep[] = [
  // easiest first (2026-11-07): ids keep their old numbers, the order of this list is the order of the chapters
  { id: 'm01-hello', kind: 'main', goal: { event: 'npc_open', where: { npc: 'guide' } }, reward: R(20, 5), guide: { npc: 'guide' } },
  { id: 'm03-look', kind: 'main', goal: { event: ['avatar_save', 'clothes_wardrobe_save'] }, reward: R(20, 10), guide: { area: 'clothes' } },
  // id kept from "Make a friend" (2026-11-27: now a solo shadowing lesson, so it never waits for other players)
  { id: 'm07-friend', kind: 'main', goal: { event: 'shadowing_done' }, reward: R(20, 10), guide: { open: 'shadow' } },
  { id: 'm10-sports', kind: 'main', goal: { event: 'minigame_done', where: { game: PLAY } }, reward: R(30, 10), guide: { area: 'sports' } },
  { id: 'm08-river', kind: 'main', goal: { event: ['ferry_board', 'boat_board'] }, reward: R(30, 10), guide: { place: 'ferry' } },
  { id: 'm04-shopping', kind: 'main', goal: { event: 'shopping_done' }, reward: R(30, 10), guide: { area: 'supermarket' } },
  { id: 'm06-chef', kind: 'main', goal: { event: 'minigame_done', where: { game: 'cooking' } }, reward: R(30, 10), guide: { place: 'kitchen' } },
  { id: 'm11-book', kind: 'main', goal: { event: 'book_quiz' }, reward: R(30, 10), guide: { place: 'library' } },
  { id: 'm05-dinner', kind: 'main', goal: { event: 'restaurant_pay' }, reward: R(30, 10), guide: { area: 'restaurant' } },
  // the hotel panel games (take a booking, be a guest) count too: they are what most players find first
  { id: 'm09-hotel', kind: 'main', goal: { event: ['hotel_checkout', 'hotel_booking_done', 'hotel_guest_done'] }, reward: R(40, 15), guide: { area: 'hotel' } },
  { id: 'm02-coffee', kind: 'main', goal: { event: 'quest_end', where: { npc: 'barista', status: 'completed' } }, reward: R(30, 8), guide: { npc: 'barista' } },
  { id: 'm12-citizen', kind: 'main', goal: { event: 'stamp', stamps: 6 }, reward: R(100, 50) },
];

/** Three tasks per area (and the river); all three = the stamp. */
const area = (a: AreaId | 'river', tasks: [string, JourneyGoal, JourneyGuide?][]): JourneyStep[] =>
  tasks.map(([id, goal, guide]) => ({ id: `a-${a}-${id}`, kind: 'area' as const, area: a, goal, reward: R(15, 4), guide: guide ?? (a === 'river' ? { place: 'river' } : { area: a }) }));
const cards = (a: AreaId, n = 5): JourneyGoal => ({ event: 'word_card_open', where: { area: a }, count: n });
const quiz = (a: AreaId): JourneyGoal => ({ event: 'quiz_done', where: { area: a } });
const talk = (npc: string): JourneyGoal => ({ event: 'quest_end', where: { npc, status: 'completed' } });
export const AREA_STEPS: JourneyStep[] = [
  ...area('zoo', [['cards', cards('zoo')], ['quiz', quiz('zoo')], ['keeper', talk('zookeeper')]]),
  ...area('farm', [['plant', { event: 'myfarm_plant' }], ['harvest', { event: 'myfarm_harvest' }], ['visit', { event: 'myfarm_visit' }]]),
  ...area('restaurant', [['order', { event: 'restaurant_order' }], ['cook', { event: 'minigame_done', where: { game: 'cooking' } }, { place: 'kitchen' }], ['tip', { event: 'restaurant_pay', where: { ok: true, tip: [10, 15, 20] } }]]),
  ...area('supermarket', [['cards', cards('supermarket')], ['list', { event: 'shopping_done' }], ['grocer', { ...talk('grocer'), or: [{ event: 'shopping_done', where: { till: true } }] }]]),
  ...area('home', [['cards', cards('home')], ['shelf', { event: 'book_bought' }, { place: 'library' }], ['mum', talk('mum')]]),
  ...area('school', [['cards', cards('school')], ['quiz', quiz('school')], ['teacher', talk('teacher')]]),
  ...area('clothes', [['cards', cards('clothes')], ['outfit', { event: 'clothes_wardrobe_save' }], ['stylist', talk('stylist')]]),
  ...area('cinema', [['cards', cards('cinema')], ['read', { event: 'book_quiz' }, { place: 'library' }], ['usher', talk('usher')]]),
  ...area('station', [['cards', cards('station')], ['tickets', { event: 'station_tickets_done' }], ['master', talk('stationmaster')]]),
  ...area('hospital', [['cards', cards('hospital')], ['pharmacy', { event: 'hospital_pharmacy_done' }], ['doctor', talk('doctor')]]),
  ...area('hotel', [['checkin', { event: ['hotel_checkin', 'hotel_booking_done'] }], ['service', { event: ['hotel_room_service', 'hotel_guest_done'] }], ['checkout', { event: 'hotel_checkout' }]]),
  ...area('career', [['register', { event: 'career_register' }], ['cards', cards('career')], ['quiz', quiz('career')]]),
  ...area('sports', [['goal', { event: 'football_goal' }], ['hoops', { event: 'minigame_done', where: { game: 'hoops' } }], ['coach', { event: 'minigame_done', where: { game: 'coach' } }]]),
  ...area('river', [['ferry', { event: 'ferry_board' }, { place: 'ferry' }], ['row', { event: 'boat_board' }, { place: 'kiosk' }], ['fish', { event: 'fishing_catch', count: 3 }, { place: 'fishing' }]]),
];
export const STAMP_AREAS = [...new Set(AREA_STEPS.map((s) => s.area!))];

/** Every day: one listening and one shadowing lesson (ears and mouth), then DAILY_COUNT tasks from the pool. */
export const DAILY_SKILLS: JourneyStep[] = [
  { id: 'd-listen', kind: 'daily', goal: { event: 'listening_done' }, reward: R(15, 4), guide: { open: 'listen' } },
  { id: 'd-shadow', kind: 'daily', goal: { event: 'shadowing_done' }, reward: R(15, 4), guide: { open: 'shadow' } },
];
/** Daily tasks: the skills above plus a few picked per player and day. */
export const DAILY_POOL: JourneyStep[] = [
  { id: 'd-quest', kind: 'daily', goal: { event: 'quest_end', where: { status: 'completed' } }, reward: R(15, 3) },
  { id: 'd-cards', kind: 'daily', goal: { event: 'word_card_open', count: 5 }, reward: R(10, 3) },
  { id: 'd-fish', kind: 'daily', goal: { event: 'fishing_catch', count: 2 }, reward: R(10, 3), guide: { place: 'fishing' } },
  { id: 'd-cook', kind: 'daily', goal: { event: 'minigame_done', where: { game: 'cooking' } }, reward: R(15, 3), guide: { place: 'kitchen' } },
  { id: 'd-read', kind: 'daily', goal: { event: 'book_quiz' }, reward: R(15, 3), guide: { place: 'library' } },
  // id kept from "Say 3 things in the chat": now solo, talk to 3 shopkeepers
  { id: 'd-chat', kind: 'daily', goal: { event: 'npc_open', count: 3 }, reward: R(10, 3) },
  { id: 'd-sport', kind: 'daily', goal: { event: 'minigame_done', where: { game: PLAY } }, reward: R(15, 3), guide: { area: 'sports' } },
  { id: 'd-hug', kind: 'daily', goal: { event: 'critter_hug' }, reward: R(10, 2) },
  { id: 'd-quiz', kind: 'daily', goal: { event: 'quiz_done' }, reward: R(15, 3) },
  { id: 'd-farm', kind: 'daily', goal: { event: 'myfarm_harvest' }, reward: R(10, 3), guide: { area: 'farm' } },
  { id: 'd-till', kind: 'daily', goal: { event: 'minigame_done', where: { game: 'checkout' } }, reward: R(15, 3), guide: { area: 'supermarket' } },
  { id: 'd-movie', kind: 'daily', goal: { event: 'minigame_done', where: { game: 'movie' } }, reward: R(15, 3), guide: { area: 'cinema' } },
  { id: 'd-class', kind: 'daily', goal: { event: 'minigame_done', where: { game: 'class' } }, reward: R(15, 3), guide: { area: 'school' } },
  { id: 'd-doctor', kind: 'daily', goal: { event: 'minigame_done', where: { game: 'clinic' } }, reward: R(15, 3), guide: { area: 'hospital' } },
  { id: 'd-zoo-feed', kind: 'daily', goal: { event: 'minigame_done', where: { game: 'zookeeper' } }, reward: R(15, 3), guide: { area: 'zoo' } },
  { id: 'd-farmhand', kind: 'daily', goal: { event: 'minigame_done', where: { game: 'farmhand' } }, reward: R(10, 3), guide: { area: 'farm' } },
  { id: 'd-room', kind: 'daily', goal: { event: 'home_place' }, reward: R(10, 3), guide: { area: 'home' } },
  { id: 'd-train', kind: 'daily', goal: { event: 'minigame_done', where: { game: 'train' } }, reward: R(15, 3), guide: { area: 'station' } },
];
/**
 * "A day in English Street": eight steps from morning to night, one after the other, new every day (Vietnam day).
 * `hour` is the time of day the step is set at (for the story text and the clock icon).
 */
export const STORY_STEPS: (JourneyStep & { hour: number })[] = [
  { id: 's1-morning', kind: 'story', hour: 7, goal: { event: 'npc_open', where: { npc: 'barista' } }, reward: R(10, 3), guide: { npc: 'barista' } },
  { id: 's2-bus', kind: 'story', hour: 8, goal: { event: 'bus_ride', where: { to: 'school' } }, reward: R(10, 3) },
  { id: 's3-class', kind: 'story', hour: 9, goal: { event: 'minigame_done', where: { game: 'class' } }, reward: R(15, 4), guide: { area: 'school' } },
  { id: 's4-lunch', kind: 'story', hour: 12, goal: { event: 'restaurant_order' }, reward: R(10, 3), guide: { area: 'restaurant' } },
  { id: 's5-shopping', kind: 'story', hour: 15, goal: { event: 'shopping_done' }, reward: R(10, 3), guide: { area: 'supermarket' } },
  { id: 's6-play', kind: 'story', hour: 17, goal: { event: 'minigame_done', where: { game: [...PLAY, 'zookeeper', 'farmhand'] } }, reward: R(10, 3), guide: { area: 'sports' } },
  { id: 's7-film', kind: 'story', hour: 19, goal: { event: 'minigame_done', where: { game: 'movie' } }, reward: R(10, 3), guide: { area: 'cinema' } },
  { id: 's8-night', kind: 'story', hour: 22, goal: { event: ['home_room_enter', 'hotel_checkin'] }, reward: R(10, 3), guide: { area: 'home' } },
];
export const STORY_BONUS = R(50, 20);
/** random tasks a day (on top of DAILY_SKILLS) */
export const DAILY_COUNT = 2;
export const DAILY_BONUS = R(20, 10);

/** The day's tasks for a player (same everywhere: hash of id + date). */
export function dailyFor(playerId: string, day: string): string[] {
  let h = 2166136261;
  for (const ch of `${playerId}|${day}`) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  const pool = DAILY_POOL.map((s) => s.id);
  const out: string[] = DAILY_SKILLS.map((s) => s.id);
  while (out.length < DAILY_SKILLS.length + DAILY_COUNT && pool.length) {
    h = Math.imul(h ^ (h >>> 13), 0x5bd1e995) >>> 0;
    out.push(pool.splice(h % pool.length, 1)[0]!);
  }
  return out;
}

// ---- weekly challenge (everybody together) and invites ---------------------------------------------------
export interface WeeklyChallenge {
  id: string;
  goal: JourneyGoal;
  /** the whole server's target */
  target: number;
  /** paid to everyone who helped, when the target is reached */
  reward: { xp: number; coins: number };
}
export const WEEKLY: WeeklyChallenge[] = [
  { id: 'w-goals', goal: { event: 'football_goal' }, target: 60, reward: R(60, 30) },
  { id: 'w-quests', goal: { event: 'quest_end', where: { status: 'completed' } }, target: 80, reward: R(60, 30) },
  { id: 'w-fish', goal: { event: 'fishing_catch' }, target: 100, reward: R(60, 30) },
  { id: 'w-books', goal: { event: 'book_quiz' }, target: 50, reward: R(60, 30) },
  { id: 'w-dishes', goal: { event: 'minigame_done', where: { game: 'cooking' } }, target: 50, reward: R(60, 30) },
];
/** Week key in Vietnam time, Monday first: "2026-W45". */
export function weekKey(ms = Date.now()): string {
  const d = new Date(ms + 7 * 3600_000);
  const day = (d.getUTCDay() + 6) % 7;
  d.setUTCDate(d.getUTCDate() - day + 3);
  const firstThursday = new Date(Date.UTC(d.getUTCFullYear(), 0, 4));
  const week = 1 + Math.round(((d.getTime() - firstThursday.getTime()) / 86_400_000 - 3 + ((firstThursday.getUTCDay() + 6) % 7)) / 7);
  return `${d.getUTCFullYear()}-W${String(week).padStart(2, '0')}`;
}
export function weeklyFor(week: string): WeeklyChallenge {
  let h = 0;
  for (const ch of week) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return WEEKLY[h % WEEKLY.length]!;
}
export interface WeeklyView {
  id: string;
  week: string;
  count: number;
  target: number;
  mine: number;
  done: boolean;
}
/** Inviting a friend (link with ?invite=<playerId>): paid when the friend finishes the shopping chapter (chapter 6). */
export const INVITE_REWARD = R(40, 20);
export const INVITEE_BONUS = R(20, 10);
export const INVITE_PAY_STEP = 'm04-shopping';
/** The chapter number (1-based) that pays an invite. */
export const INVITE_PAY_CHAPTER = MAIN_STEPS.findIndex((s) => s.id === INVITE_PAY_STEP) + 1;

/**
 * One-off bonus tasks. "Install the game": opening English Street as an installed app (home-screen web app, or
 * the store app) sends `app_installed` once; a big reward because most players don't know they can.
 */
export const APP_INSTALL_STEP = 'b-install-app';
export const BONUS_STEPS: JourneyStep[] = [{ id: APP_INSTALL_STEP, kind: 'bonus', goal: { event: 'app_installed' }, reward: R(50, 200) }];

// ---- careers ---------------------------------------------------------------------------------------------
/**
 * Jobs you can register for at the Career Centre (activity tab, event `career_register {job}`). Registering
 * adds the job to JourneyState.careers (and makes it the current one, `career`); from then on that job's
 * CAREER_STEPS count (all open at once) and the passport shows them with a rank. You can hold several jobs.
 * More jobs come later (CAREER_SOON, shown as "coming soon").
 */
export const CAREERS = ['it', 'nurse'] as const;
export type CareerId = (typeof CAREERS)[number];
export const CAREER_INFO: Record<CareerId, { icon: string; name: string }> = {
  it: { icon: '💻', name: 'IT' },
  nurse: { icon: '🩺', name: 'Nurse' },
};
export const CAREER_SOON = [
  { icon: '👨‍🍳', name: 'Chef' },
  { icon: '🎨', name: 'Designer' },
  { icon: '👩‍🏫', name: 'Teacher' },
];
export const isCareer = (v: unknown): v is CareerId => typeof v === 'string' && (CAREERS as readonly string[]).includes(v);
/** Every job registered for (older states only have `career`). */
export const careersOf = (st: { career?: CareerId; careers?: CareerId[] }): CareerId[] => [...new Set([...(st.careers ?? []), ...(st.career ? [st.career] : [])])];
/** The three solo games of each job (career_<job>_<game>_done {pass}). */
export const CAREER_GAMES: Record<CareerId, string[]> = { it: ['helpdesk', 'bug', 'standup'], nurse: ['ward', 'chart', 'handover'] };
const gameEvents = (j: CareerId) => CAREER_GAMES[j].map((g) => `career_${j}_${g}_done`);
const job = (j: CareerId, tasks: [string, JourneyGoal, JourneyGuide, number, number][]): JourneyStep[] =>
  tasks.map(([id, goal, guide, xp, coins]) => ({ id: `c-${j}-${id}`, kind: 'career' as const, job: j, goal, reward: R(xp, coins), guide }));
const desk: JourneyGuide = { area: 'career' };
const passed = (j: CareerId, g: string): JourneyGoal => ({ event: `career_${j}_${g}_done`, where: { pass: true } });
export const CAREER_STEPS: JourneyStep[] = [
  ...job('it', [
    ['helpdesk', passed('it', 'helpdesk'), desk, 20, 6],
    ['bug', passed('it', 'bug'), desk, 20, 6],
    ['standup', passed('it', 'standup'), desk, 20, 6],
    ['words', { event: 'word_card_open', where: { area: 'career' }, count: 8 }, { area: 'career' }, 15, 4],
    ['firstday', { event: 'quest_end', where: { npc: 'techlead', status: 'completed' } }, { npc: 'techlead' }, 30, 8],
    ['overtime', { event: gameEvents('it'), where: { pass: true }, count: 6 }, desk, 30, 10],
    ['interview', { event: 'quest_end', where: { questId: 'career-interview-01', status: 'completed' } }, { npc: 'advisor' }, 40, 15],
  ]),
  ...job('nurse', [
    ['ward', passed('nurse', 'ward'), desk, 20, 6],
    ['chart', passed('nurse', 'chart'), desk, 20, 6],
    ['handover', passed('nurse', 'handover'), desk, 20, 6],
    ['words', { event: 'word_card_open', where: { area: 'hospital' }, count: 8 }, { area: 'hospital' }, 15, 4],
    ['firstday', { event: 'quest_end', where: { npc: 'nurse', status: 'completed' } }, { npc: 'nurse' }, 30, 8],
    ['overtime', { event: gameEvents('nurse'), where: { pass: true }, count: 6 }, desk, 30, 10],
    ['interview', { event: 'quest_end', where: { questId: 'career-nurse-interview-01', status: 'completed' } }, { npc: 'advisor' }, 40, 15],
  ]),
];
/** Ranks of each job by number of its tasks done (the last one = all of them). */
const RANK_AT = [0, 2, 4, 6, 7];
export const CAREER_RANKS: Record<CareerId, { at: number; name: string }[]> = {
  it: ['Intern', 'Junior', 'Developer', 'Senior', 'Tech Lead'].map((name, i) => ({ at: RANK_AT[i]!, name })),
  nurse: ['Student Nurse', 'Junior Nurse', 'Staff Nurse', 'Senior Nurse', 'Head Nurse'].map((name, i) => ({ at: RANK_AT[i]!, name })),
};
export const careerSteps = (j: CareerId) => CAREER_STEPS.filter((s) => s.job === j);
export function careerRank(j: CareerId, done: string[]): { rank: number; name: string; done: number; total: number } {
  const steps = careerSteps(j);
  const n = steps.filter((s) => done.includes(s.id)).length;
  let rank = 0;
  CAREER_RANKS[j].forEach((r, i) => n >= r.at && (rank = i));
  return { rank, name: CAREER_RANKS[j][rank]!.name, done: n, total: steps.length };
}

/** Where each job works: once you have a job, the day's 8:00 bus goes there instead of to school. */
export const CAREER_WORKPLACE: Record<CareerId, AreaId> = { it: 'career', nurse: 'hospital' };
const WORK_BUS = CAREERS.map((j) => ({ id: `s2-work-${j}`, kind: 'story' as const, hour: 8, job: j, goal: { event: 'bus_ride', where: { to: CAREER_WORKPLACE[j] } }, reward: R(10, 3), guide: { area: CAREER_WORKPLACE[j] } }));
/** A day in English Street for this player: with a job (the last chosen), the bus goes to work, not to school. */
export function storySteps(st: { career?: CareerId }): (JourneyStep & { hour: number })[] {
  const work = st.career && WORK_BUS.find((s) => s.job === st.career);
  return work ? STORY_STEPS.map((s) => (s.id === 's2-bus' ? work : s)) : STORY_STEPS;
}

export const ALL_STEPS: JourneyStep[] = [...MAIN_STEPS, ...AREA_STEPS, ...CAREER_STEPS, ...DAILY_SKILLS, ...DAILY_POOL, ...STORY_STEPS, ...WORK_BUS, ...BONUS_STEPS];
export const stepById = (id: string) => ALL_STEPS.find((s) => s.id === id);

/** Saved per player (User.gameState.journey). */
export interface JourneyState {
  /** finished step ids (main + area) */
  done: string[];
  /** counters for steps that need several events */
  prog: Record<string, number>;
  /** today's daily tasks */
  day: string;
  daily: string[];
  dailyDone: string[];
  dailyProg: Record<string, number>;
  dailyBonus: boolean;
  /** tracked side steps (shown on the HUD under the main one) */
  tracked: string[];
  /** friends who joined with my invite link and finished the invite chapter (INVITE_PAY_STEP) */
  invited?: number;
  /** "A day in English Street": steps done today (index of the next one) and whether today's bonus was paid */
  story?: number;
  storyBonus?: boolean;
  /** main chapters count in any order (2026-11-07); set once the old events were looked at again */
  mainAny?: boolean;
  /** the job chosen last at the Career Centre (shown first) */
  career?: CareerId;
  /** every job registered for (their CAREER_STEPS count); see careersOf() */
  careers?: CareerId[];
}
/** What the API sends to the game. */
export interface JourneyView {
  state: JourneyState;
  /** the current main chapter (index), or MAIN_STEPS.length when all are done */
  chapter: number;
  stamps: string[];
  weekly: WeeklyView | null;
}
/** Pushed by the game server when a step is finished. */
export interface JourneyEvent {
  /** step ids, plus 'daily-bonus', 'weekly', 'invite' (my friend joined), 'welcome' (I joined with an invite) */
  done: { id: string; xp: number; coins: number; /** 💎 gift (main chapters, signed-up players) */ gems?: number }[];
  stamp?: string;
}

/** Does an event match a goal? */
export function goalMatches(goal: JourneyGoal, name: string, props: Record<string, unknown>): boolean {
  if (goal.or?.some((g) => goalMatches(g, name, props))) return true;
  const names = Array.isArray(goal.event) ? goal.event : [goal.event];
  if (!names.includes(name)) return false;
  for (const [k, want] of Object.entries(goal.where ?? {})) {
    const v = props[k];
    if (Array.isArray(want)) {
      if (!want.some((w) => w === v)) return false;
    } else if (typeof want === 'string' && want.endsWith('*')) {
      if (typeof v !== 'string' || !v.startsWith(want.slice(0, -1))) return false;
    } else if (v !== want) return false;
  }
  return true;
}
