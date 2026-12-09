import { test } from 'node:test';
import assert from 'node:assert/strict';
import { AREA_STEPS, MAIN_STEPS, careerRank, dailyFor, weekKey, weeklyFor, type JourneyState } from '@es/shared';
import { applyEvent, chapterOf, stampsOf, today } from './engine';

const fresh = (daily: string[] = []): JourneyState => ({ done: [], prog: {}, day: '2026-11-06', daily, dailyDone: [], dailyProg: {}, dailyBonus: false, tracked: [] });

test('main chapters count in any order; the current one is the first not done', () => {
  const st = fresh();
  // a later chapter first (the coffee): it counts, chapter 1 stays current
  assert.equal(applyEvent(st, 'quest_end', { npc: 'barista', status: 'failed' }).done.length, 0);
  assert.deepEqual(applyEvent(st, 'quest_end', { npc: 'barista', status: 'completed' }).done.map((s) => s.id), ['m02-coffee']);
  assert.equal(chapterOf(st), 0);
  assert.deepEqual(applyEvent(st, 'npc_open', { npc: 'guide' }).done.map((s) => s.id), ['m01-hello']);
  assert.equal(chapterOf(st), 1);
  assert.deepEqual(applyEvent(st, 'avatar_save', {}).done.map((s) => s.id), ['m03-look']);
  // the same events again pay nothing
  assert.equal(applyEvent(st, 'avatar_save', {}).done.length, 0);
  assert.equal(applyEvent(st, 'quest_end', { npc: 'barista', status: 'completed' }).done.length, 0);
});

test('counts, lists of values, area stamps', () => {
  const st = fresh();
  for (let i = 0; i < 4; i++) assert.equal(applyEvent(st, 'word_card_open', { area: 'zoo' }).done.length, 0);
  assert.deepEqual(applyEvent(st, 'word_card_open', { area: 'zoo' }).done.map((s) => s.id), ['a-zoo-cards']);
  applyEvent(st, 'quiz_done', { area: 'zoo' });
  const r = applyEvent(st, 'quest_end', { npc: 'zookeeper', status: 'completed' });
  assert.equal(r.stamp, 'zoo');
  assert.deepEqual(stampsOf(st), ['zoo']);
  // tip must be 10/15/20 and right
  assert.ok(!applyEvent(st, 'restaurant_pay', { tip: 0, ok: true }).done.some((s) => s.id === 'a-restaurant-tip'));
  assert.ok(!applyEvent(st, 'restaurant_pay', { tip: 15, ok: false }).done.some((s) => s.id === 'a-restaurant-tip'));
  assert.ok(applyEvent(st, 'restaurant_pay', { tip: 15, ok: true }).done.some((s) => s.id === 'a-restaurant-tip'));
});

test('six stamps finish the last chapter when it is current', () => {
  const st = fresh();
  st.done = MAIN_STEPS.slice(0, 11).map((s) => s.id);
  const areas = ['zoo', 'farm', 'school', 'clothes', 'station', 'hospital'];
  st.done.push(...AREA_STEPS.filter((s) => areas.slice(0, 5).includes(s.area!)).map((s) => s.id));
  st.done.push(...AREA_STEPS.filter((s) => s.area === 'hospital').slice(0, 2).map((s) => s.id));
  const r = applyEvent(st, 'quest_end', { npc: 'doctor', status: 'completed' });
  assert.equal(r.stamp, 'hospital');
  assert.ok(r.done.some((s) => s.id === 'm12-citizen'));
});

test('daily tasks and the bonus', () => {
  const st = fresh(['d-hug', 'd-quiz', 'd-farm']);
  applyEvent(st, 'critter_hug', {});
  applyEvent(st, 'quiz_done', { area: 'farm' });
  const r = applyEvent(st, 'myfarm_harvest', {});
  assert.ok(r.dailyBonus);
  assert.equal(applyEvent(st, 'critter_hug', {}).dailyBonus, false);
});

test('daily picks and weekly are stable', () => {
  assert.deepEqual(dailyFor('player-1', '2026-11-06'), dailyFor('player-1', '2026-11-06'));
  assert.equal(new Set(dailyFor('player-1', '2026-11-06')).size, 4);
  assert.match(weekKey(Date.UTC(2026, 10, 6)), /^2026-W4[45]$/);
  assert.ok(weeklyFor('2026-W45').id.startsWith('w-'));
});

test('a day in English Street: steps in order, bonus once, new every day', () => {
  const st: JourneyState = { done: [], prog: {}, day: today(), daily: [], dailyDone: [], dailyProg: {}, dailyBonus: false, tracked: [] };
  // out of order: the class does not count before breakfast
  assert.ok(applyEvent(st, 'minigame_done', { game: 'class' }).done.length === 0);
  assert.ok(applyEvent(st, 'npc_open', { npc: 'barista' }).done.some((s) => s.id === 's1-morning'));
  assert.ok(applyEvent(st, 'bus_ride', { to: 'school' }).done.some((s) => s.id === 's2-bus'));
  for (const [n, p] of [['minigame_done', { game: 'class' }], ['restaurant_order', {}], ['shopping_done', {}], ['minigame_done', { game: 'hoops' }], ['minigame_done', { game: 'movie' }]] as const) applyEvent(st, n, p);
  const last = applyEvent(st, 'home_room_enter', {});
  assert.ok(last.storyBonus && st.story === 8);
  assert.ok(!applyEvent(st, 'home_room_enter', {}).storyBonus);
});

test('a counter that moves without finishing a step is reported (so the state is saved)', () => {
  const st = fresh(['d-fish']);
  const one = applyEvent(st, 'fishing_catch', { fish: 'carp' });
  assert.equal(one.done.length, 0);
  assert.equal(one.counted, true);
  assert.equal(st.dailyProg['d-fish'], 1);
  assert.deepEqual(applyEvent(st, 'fishing_catch', { fish: 'perch' }).done.map((s) => s.id).includes('d-fish'), true);
  assert.equal(applyEvent(st, 'page_load', {}).counted, false);
});

test('chapter 3 and the daily d-chat can be done alone (shadowing, shopkeepers)', () => {
  const st = fresh(['d-listen', 'd-shadow', 'd-chat']);
  const r = applyEvent(st, 'shadowing_done', {});
  assert.ok(r.done.some((s) => s.id === 'm07-friend'));
  assert.ok(r.done.some((s) => s.id === 'd-shadow'));
  for (const npc of ['guide', 'barista', 'grocer']) applyEvent(st, 'npc_open', { npc });
  assert.ok(st.dailyDone.includes('d-chat'));
  assert.equal(applyEvent(fresh(), 'chat_send', {}).done.length, 0);
});

test('the hotel panel games count for the hotel chapter and two hotel tasks', () => {
  const st = fresh();
  const r = applyEvent(st, 'hotel_booking_done', { correct: 10, total: 12 });
  assert.ok(r.done.some((s) => s.id === 'm09-hotel'));
  assert.ok(r.done.some((s) => s.id === 'a-hotel-checkin'));
  assert.ok(applyEvent(st, 'hotel_guest_done', {}).done.some((s) => s.id === 'a-hotel-service'));
});

test('paying Sam at the supermarket till counts as talking to the grocer', () => {
  const st = fresh();
  assert.ok(!applyEvent(st, 'shopping_done', { till: false }).done.some((s) => s.id === 'a-supermarket-grocer'));
  assert.ok(applyEvent(st, 'shopping_done', { till: true, correct: 4 }).done.some((s) => s.id === 'a-supermarket-grocer'));
  assert.ok(applyEvent(fresh(), 'quest_end', { npc: 'grocer', status: 'completed' }).done.some((s) => s.id === 'a-supermarket-grocer'));
});

test('career tasks appear only after registering for the job', () => {
  const st = fresh();
  // before registering, the IT games pay nothing and count nothing for the career
  assert.ok(!applyEvent(st, 'career_it_helpdesk_done', { pass: true }).done.some((s) => s.kind === 'career'));
  assert.equal(st.prog['c-it-helpdesk'], undefined);
  const reg = applyEvent(st, 'career_register', { job: 'it' });
  assert.equal(st.career, 'it');
  assert.equal(reg.counted, true);
  assert.ok(reg.done.some((s) => s.id === 'a-career-register'));
  // a job that does not exist is ignored
  applyEvent(st, 'career_register', { job: 'pilot' });
  assert.equal(st.career, 'it');
  assert.ok(!applyEvent(st, 'career_it_bug_done', { pass: false }).done.some((s) => s.id === 'c-it-bug'));
  assert.ok(applyEvent(st, 'career_it_bug_done', { pass: true }).done.some((s) => s.id === 'c-it-bug'));
  assert.ok(applyEvent(st, 'quest_end', { npc: 'techlead', status: 'completed' }).done.some((s) => s.id === 'c-it-firstday'));
  assert.deepEqual(careerRank('it', st.done).name, 'Junior');
  // overtime: 6 passed IT games in all (1 bug + 5 stand-ups)
  for (let i = 0; i < 5; i++) applyEvent(st, 'career_it_standup_done', { pass: true });
  assert.ok(st.done.includes('c-it-standup'));
  assert.ok(st.done.includes('c-it-overtime'));
});

test('a second job (nurse): both jobs count, each with its own ranks and interview', () => {
  const st = fresh();
  applyEvent(st, 'career_register', { job: 'it' });
  assert.ok(!applyEvent(st, 'career_nurse_ward_done', { pass: true }).done.some((s) => s.kind === 'career'));
  const reg = applyEvent(st, 'career_register', { job: 'nurse' });
  assert.equal(reg.counted, true);
  assert.equal(st.career, 'nurse');
  assert.deepEqual(st.careers, ['it', 'nurse']);
  assert.ok(applyEvent(st, 'career_nurse_ward_done', { pass: true }).done.some((s) => s.id === 'c-nurse-ward'));
  // IT still counts after switching
  assert.ok(applyEvent(st, 'career_it_bug_done', { pass: true }).done.some((s) => s.id === 'c-it-bug'));
  assert.ok(applyEvent(st, 'quest_end', { npc: 'nurse', status: 'completed' }).done.some((s) => s.id === 'c-nurse-firstday'));
  assert.equal(careerRank('nurse', st.done).name, 'Junior Nurse');
  // each interview is its own quest with Grace
  const r = applyEvent(st, 'quest_end', { npc: 'advisor', questId: 'career-nurse-interview-01', status: 'completed' });
  assert.ok(r.done.some((s) => s.id === 'c-nurse-interview'));
  assert.ok(!r.done.some((s) => s.id === 'c-it-interview'));
  // hospital word cards count for the nurse
  for (let i = 0; i < 8; i++) applyEvent(st, 'word_card_open', { area: 'hospital' });
  assert.ok(st.done.includes('c-nurse-words'));
});

test('with a job, the 8:00 bus of the day goes to work, not to school', () => {
  const st = fresh();
  applyEvent(st, 'npc_open', { npc: 'barista' });
  applyEvent(st, 'career_register', { job: 'nurse' });
  assert.equal(applyEvent(st, 'bus_ride', { to: 'school' }).done.length, 0);
  assert.ok(applyEvent(st, 'bus_ride', { to: 'hospital' }).done.some((s) => s.id === 's2-work-nurse'));
  assert.equal(st.story, 2);
});
