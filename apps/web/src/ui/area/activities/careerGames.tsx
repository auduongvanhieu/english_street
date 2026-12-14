import { useState } from 'react';
import { CAREER_INFO, careerRank, careerSteps, stepById, type CareerId } from '@es/shared';
import { useLang, useT } from '../../../i18n';
import { sendAreaQuiz } from '../../../net/api';
import { flush, track } from '../../../net/analytics';
import { useArea } from '../../../store/area';
import { useJourney } from '../../../store/journey';
import { useProfile } from '../../../store/profile';
import { stepText } from '../../journey/journeyText';
import { say } from '../common';
import { JOB_GAMES, type CareerGame, type Kind, type OrderItem, type Ticket, type WrongWordItem } from './careerData';

/**
 * The three games of a job and its "desk" (rank, games, tasks). Shown in the Career Centre panel (Career.tsx) and,
 * for nurses, in the City Hospital panel too. 5 rounds a game, 3 right = passed → `career_<job>_<game>_done {pass}`.
 */
const shuffle = <T,>(a: T[]) => [...a].sort(() => Math.random() - 0.5);
const ROUND = 5;
export const PASS = 3;
type Done = (correct: number, total: number, wrong: string[]) => void;

function Choice({ g, onDone }: { g: Extract<CareerGame, { type: 'choice' }>; onDone: Done }) {
  const t = useT();
  const noTr = useLang((s) => s.lang === 'en');
  const [qs] = useState(() => shuffle(g.items).slice(0, ROUND).map((q: Ticket) => ({ ...q, options: shuffle(q.options) })));
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [wrong, setWrong] = useState<string[]>([]);
  const q = qs[i]!;
  const choose = (k: number) => {
    setPicked(k);
    if (q.options[k]![1] === 'ok') {
      setScore((s) => s + 1);
      say(q.options[k]![0]);
    } else setWrong((w) => [...w, q.item]);
  };
  const next = () => {
    if (i + 1 >= qs.length) return onDone(score, qs.length, wrong);
    setI(i + 1);
    setPicked(null);
  };
  const kind: Kind | null = picked !== null ? q.options[picked]![1] : null;
  return (
    <div className="space-y-3">
      <div className="text-xs text-gray-500">{t(g.count, { n: i + 1, total: qs.length })}</div>
      <div className="flex items-start gap-3 rounded-xl bg-indigo-50 p-3">
        <span className="text-4xl">{q.icon}</span>
        <div>
          <div className="text-xs font-semibold text-indigo-700">{q.who}</div>
          <p className="text-base font-medium" dir="ltr">
            “{q.en}”{' '}
            <button type="button" onClick={() => say(q.en)} className="text-xs" aria-label={t('Listen')}>
              🔊
            </button>
          </p>
          {!noTr && t(q.en) !== q.en ? <p className="text-xs text-gray-600">{t(q.en)}</p> : null}
          <p className="mt-1 text-xs text-gray-600">{t(g.ask)}</p>
        </div>
      </div>
      <div className="grid gap-1.5">
        {q.options.map(([en, k], j) => {
          const st = picked === null ? 'bg-white' : k === 'ok' ? 'border-green-500 bg-green-50' : j === picked ? 'border-red-400 bg-red-50' : 'opacity-60';
          return (
            <button key={en} type="button" disabled={picked !== null} onClick={() => choose(j)} className={`min-h-11 rounded-xl border-2 px-3 py-2 text-start text-sm ${st}`} dir="ltr">
              {en}
            </button>
          );
        })}
      </div>
      {picked !== null ? (
        <div className="space-y-2">
          {kind === 'ok' ? <div className="rounded-lg bg-green-50 px-3 py-2 text-sm font-semibold">✓ {t(g.ok, { name: q.who })}</div> : <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">{t(g.tips[kind as Exclude<Kind, 'ok'>])}</div>}
          <button type="button" onClick={next} className="min-h-11 w-full rounded-lg bg-indigo-600 text-sm font-semibold text-white">
            {i + 1 >= qs.length ? t('Finish') : t('Next')} →
          </button>
        </div>
      ) : null}
    </div>
  );
}

function WrongWord({ g, onDone }: { g: Extract<CareerGame, { type: 'word' }>; onDone: Done }) {
  const t = useT();
  const [qs] = useState(() => shuffle(g.items).slice(0, ROUND));
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [wrong, setWrong] = useState<string[]>([]);
  const [text, bad, fix, item] = qs[i]! as WrongWordItem;
  const words = text.split(' ');
  const fixed = words.map((w, k) => (k === bad ? fix : w)).join(' ');
  const choose = (k: number) => {
    setPicked(k);
    if (k === bad) setScore((s) => s + 1);
    else setWrong((w) => [...w, item]);
    say(fixed);
  };
  const next = () => {
    if (i + 1 >= qs.length) return onDone(score, qs.length, wrong);
    setI(i + 1);
    setPicked(null);
  };
  return (
    <div className="space-y-3">
      <div className="text-xs text-gray-500">{t(g.count, { n: i + 1, total: qs.length })}</div>
      <div className="rounded-xl bg-amber-50 p-3">
        <p className="text-xs text-gray-600">
          {g.icon} {t(g.ask)}
        </p>
        <div className="mt-2 flex flex-wrap gap-1.5" dir="ltr">
          {words.map((w, k) => {
            const st = picked === null ? 'bg-white' : k === bad ? 'border-green-500 bg-green-50' : k === picked ? 'border-red-400 bg-red-50' : 'opacity-70';
            return (
              <button key={k} type="button" disabled={picked !== null} onClick={() => choose(k)} className={`min-h-11 rounded-lg border-2 px-2.5 font-mono text-base ${st}`}>
                {w}
              </button>
            );
          })}
        </div>
      </div>
      {picked !== null ? (
        <div className="space-y-2">
          <div className={`rounded-lg px-3 py-2 text-sm ${picked === bad ? 'bg-green-50' : 'bg-red-50 text-red-800'}`}>
            <b>{picked === bad ? `✓ ${t('Found it!')}` : `✗ ${t('Not this one.')}`}</b>
            <div className="mt-1" dir="ltr">
              <span className="line-through opacity-60">{words[bad]}</span> → <b>{fix}</b>
            </div>
            <div className="mt-1 flex items-start gap-1.5" dir="ltr">
              <span className="italic">“{fixed}”</span>
              <button type="button" onClick={() => say(fixed)} className="text-xs" aria-label={t('Listen')}>
                🔊
              </button>
            </div>
          </div>
          <button type="button" onClick={next} className="min-h-11 w-full rounded-lg bg-amber-600 text-sm font-semibold text-white">
            {i + 1 >= qs.length ? t('Finish') : t('Next')} →
          </button>
        </div>
      ) : null}
    </div>
  );
}

/** One sentence for each part (in the order of `parts`), then one more. */
function orderRound(g: Extract<CareerGame, { type: 'order' }>): OrderItem[] {
  const first = Object.keys(g.parts).map((p) => shuffle(g.items.filter((s) => s[0] === p))[0]!).filter(Boolean);
  const rest = shuffle(g.items.filter((s) => !first.includes(s)));
  return [...first, ...rest].slice(0, ROUND);
}
function OrderWords({ g, onDone }: { g: Extract<CareerGame, { type: 'order' }>; onDone: Done }) {
  const t = useT();
  const [qs] = useState(() => orderRound(g));
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [wrong, setWrong] = useState<string[]>([]);
  const [part, text, item] = qs[i]!;
  const words = text.split(' ');
  const [tiles, setTiles] = useState(() => shuffle(words.map((w, k) => ({ w, k }))));
  const [placed, setPlaced] = useState<number[]>([]);
  const full = placed.length === words.length;
  const ok = full && placed.map((k) => words[k]).join(' ') === text;
  const tap = (k: number) => {
    const p = [...placed, k];
    setPlaced(p);
    if (p.length === words.length) {
      if (p.map((x) => words[x]).join(' ') === text) setScore((s) => s + 1);
      else setWrong((w) => [...w, item]);
      say(text);
    }
  };
  const next = () => {
    if (i + 1 >= qs.length) return onDone(score, qs.length, wrong);
    setI(i + 1);
    setPlaced([]);
    setTiles(shuffle(qs[i + 1]![1].split(' ').map((w, k) => ({ w, k }))));
  };
  return (
    <div className="space-y-3">
      <div className="text-xs text-gray-500">{t(g.count, { n: i + 1, total: qs.length })}</div>
      <div className="rounded-xl bg-emerald-50 p-3">
        <p className="text-sm font-semibold">
          {g.speaker}: {t(g.parts[part] ?? '')}
        </p>
        <p className="mt-0.5 text-xs text-gray-600">{t('Put the words in order.')}</p>
        <div className="mt-2 flex min-h-12 flex-wrap gap-1.5 rounded-lg border-2 border-dashed border-emerald-300 bg-white p-1.5" dir="ltr">
          {placed.map((k, j) => (
            <button key={j} type="button" disabled={full} onClick={() => setPlaced(placed.slice(0, j))} className="min-h-10 rounded-lg bg-emerald-600 px-2.5 text-sm font-medium text-white">
              {words[k]}
            </button>
          ))}
        </div>
      </div>
      {!full ? (
        <div className="flex flex-wrap gap-1.5" dir="ltr">
          {tiles
            .filter((x) => !placed.includes(x.k))
            .map((x) => (
              <button key={x.k} type="button" onClick={() => tap(x.k)} className="min-h-11 rounded-lg border-2 bg-white px-2.5 text-sm">
                {x.w}
              </button>
            ))}
        </div>
      ) : (
        <div className="space-y-2">
          <div className={`rounded-lg px-3 py-2 text-sm ${ok ? 'bg-green-50' : 'bg-red-50 text-red-800'}`}>
            <b>{ok ? `✓ ${t('Clear update!')}` : `✗ ${t('Not quite. The right order is:')}`}</b>
            <div className="mt-1 flex items-start gap-1.5" dir="ltr">
              <span className="italic">“{text}”</span>
              <button type="button" onClick={() => say(text)} className="text-xs" aria-label={t('Listen')}>
                🔊
              </button>
            </div>
          </div>
          <button type="button" onClick={next} className="min-h-11 w-full rounded-lg bg-emerald-600 text-sm font-semibold text-white">
            {i + 1 >= qs.length ? t('Finish') : t('Next')} →
          </button>
        </div>
      )}
    </div>
  );
}

/** Who to talk to for each job's "first day" task. */
const MENTOR: Record<CareerId, { step: string; label: string }> = {
  it: { step: 'c-it-firstday', label: 'Talk to Ken, the team lead' },
  nurse: { step: 'c-nurse-firstday', label: 'Talk to Amara, the head nurse' },
};
// labels above go through t(): keep them as keys
void [useT];

/** A job's desk: rank, its three games, its tasks; a game, then its result. */
export function JobDesk({ job, onBack }: { job: CareerId; onBack?: () => void }) {
  const t = useT();
  const done = useJourney((s) => s.view?.state.done) ?? [];
  const prog = useJourney((s) => s.view?.state.prog);
  const [game, setGame] = useState<CareerGame | null>(null);
  const [round, setRound] = useState(0);
  const [result, setResult] = useState<{ game: CareerGame; correct: number; total: number; xp: number; coins: number; capped: boolean } | null>(null);
  const finish = (g: CareerGame) => async (correct: number, total: number, wrong: string[]) => {
    let r = { xp: 0, coins: 0, capped: false };
    try {
      const res = await sendAreaQuiz('career', correct, total, wrong);
      r = res;
      if (res.badge) useArea.getState().showBadge(res.badge);
      void useProfile.getState().refresh();
    } catch {
      /* offline: no reward */
    }
    track(`career_${job}_${g.id}_done`, { correct, total, pass: correct >= PASS });
    flush();
    setResult({ game: g, correct, total, ...r });
  };
  const play = (g: CareerGame) => {
    setGame(g);
    setResult(null);
    setRound((n) => n + 1);
  };

  const busy = stepById(`c-${job}-overtime`);
  if (result) {
    const pass = result.correct >= PASS;
    return (
      <div className="py-6 text-center">
        <div className="text-4xl">{result.correct === result.total ? '🏆' : pass ? '🎉' : '💪'}</div>
        <p className="mt-2 text-lg font-bold">{t('{score} / {total} correct', { score: result.correct, total: result.total })}</p>
        <p className="text-sm">{pass ? t('Task passed! Well done.') : t('You need {n} right to pass. Try again!', { n: PASS })}</p>
        {busy && !done.includes(busy.id) ? (
          <p className="mx-auto mt-1 w-fit rounded-full bg-indigo-100 px-3 py-0.5 text-xs font-semibold text-indigo-700">
            {stepText(busy).title}: {Math.min(prog?.[busy.id] ?? 0, busy.goal.count ?? 6)}/{busy.goal.count ?? 6}
          </p>
        ) : null}
        <p className="text-sm text-emerald-700">
          +{result.xp} XP{result.coins ? ` · +${result.coins} 🪙` : ''} {result.capped ? `(${t('daily quiz limit reached')})` : ''}
        </p>
        <div className="mt-3 flex justify-center gap-2">
          <button type="button" onClick={() => play(result.game)} className="min-h-11 rounded-lg bg-indigo-600 px-5 text-sm font-semibold text-white">
            ↻ {t('Play again')}
          </button>
          <button type="button" onClick={() => (setResult(null), setGame(null))} className="min-h-11 rounded-lg border px-5 text-sm">
            {t('Back')}
          </button>
        </div>
      </div>
    );
  }

  if (game)
    return (
      <div className="py-2">
        <button type="button" onClick={() => setGame(null)} className="mb-2 text-xs text-blue-700 hover:underline">
          ← {t('Back')}
        </button>
        {game.type === 'choice' ? <Choice key={round} g={game} onDone={finish(game)} /> : game.type === 'word' ? <WrongWord key={round} g={game} onDone={finish(game)} /> : <OrderWords key={round} g={game} onDone={finish(game)} />}
      </div>
    );

  const rank = careerRank(job, done);
  const mentor = stepById(MENTOR[job].step);
  return (
    <div className="space-y-3 py-2">
      {onBack ? (
        <button type="button" onClick={onBack} className="text-xs text-blue-700 hover:underline">
          ← {t('Back')}
        </button>
      ) : null}
      <div className="rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 p-3 text-white">
        <div className="flex items-center gap-2">
          <span className="text-3xl">{CAREER_INFO[job].icon}</span>
          <div className="flex-1">
            <div className="text-xs opacity-80">{t('Your career')}</div>
            <b className="text-base">
              {t(CAREER_INFO[job].name)} · {t(rank.name)}
            </b>
          </div>
          <span className="text-sm font-semibold">
            {rank.done}/{rank.total}
          </span>
        </div>
        <div className="mt-2 h-1.5 rounded-full bg-white/30">
          <div className="h-1.5 rounded-full bg-amber-300" style={{ width: `${(rank.done / rank.total) * 100}%` }} />
        </div>
      </div>
      {JOB_GAMES[job].map((g) => (
        <button key={g.id} type="button" onClick={() => play(g)} className={`flex min-h-16 w-full items-center gap-3 rounded-xl border-2 px-3 py-2 text-start ${g.color}`}>
          <span className="text-3xl">{g.icon}</span>
          <span>
            <b className="block text-sm">{t(g.title)}</b>
            <span className="text-xs text-gray-600">{t(g.desc)}</span>
          </span>
        </button>
      ))}
      <div className="rounded-xl border bg-white p-2">
        <div className="mb-1 text-xs font-semibold text-gray-500">{t('Career tasks')}</div>
        {careerSteps(job).map((s) => (
          <div key={s.id} className="py-0.5 text-sm">
            <div className="flex items-center gap-2">
              <span>{done.includes(s.id) ? '✅' : '⬜'}</span>
              <span className={`flex-1 ${done.includes(s.id) ? 'text-gray-400 line-through' : ''}`}>{stepText(s).title}</span>
              {!done.includes(s.id) && (s.goal.count ?? 1) > 1 ? (
                <span className="rounded-full bg-indigo-100 px-2 text-xs font-semibold text-indigo-700">
                  {Math.min(prog?.[s.id] ?? 0, s.goal.count!)}/{s.goal.count}
                </span>
              ) : null}
            </div>
            {!done.includes(s.id) && (s.goal.count ?? 1) > 1 ? <p className="ms-7 text-xs text-gray-500">{stepText(s).how}</p> : null}
          </div>
        ))}
        {mentor && !done.includes(mentor.id) ? (
          <button type="button" onClick={() => (useArea.getState().setPanel(false), useJourney.getState().go(mentor))} className="mt-1 min-h-10 w-full rounded-lg bg-slate-700 text-sm font-semibold text-white">
            {CAREER_INFO[job].icon} {t(MENTOR[job].label)}
          </button>
        ) : null}
      </div>
    </div>
  );
}
