import { useState } from 'react';
import { CAREER_INFO, CAREER_SOON, careerRank, careerSteps, stepById, type AreaContentDto, type CareerId } from '@es/shared';
import { tk, useLang, useT } from '../../../i18n';
import { sendAreaQuiz } from '../../../net/api';
import { flush, track } from '../../../net/analytics';
import { useArea } from '../../../store/area';
import { useJourney } from '../../../store/journey';
import { useProfile } from '../../../store/profile';
import { stepText } from '../../journey/journeyText';
import { say } from '../common';

/**
 * 💼 Career desk (Bright Future Career Centre). Not registered yet: Grace's form, pick a job (IT now, more later);
 * that sends `career_register {job}` and the job's tasks appear in the passport (shared/journey.ts CAREER_STEPS).
 * Registered for IT: three solo games, 5 rounds each, 3 right = passed (`career_it_<game>_done {pass}`):
 *  - 🎧 Help desk: a colleague has a computer problem, choose the right and polite answer;
 *  - 🐞 Bug hunt: tap the wrong word in a work sentence;
 *  - 🗣️ Stand-up: put the words of your stand-up update in order.
 */
const shuffle = <T,>(a: T[]) => [...a].sort(() => Math.random() - 0.5);
const ROUND = 5;
const PASS = 3;

// ---------------------------------------------------------------- 🎧 help desk
type Kind = 'ok' | 'fix' | 'rude' | 'grammar';
interface Ticket {
  icon: string;
  who: string;
  en: string;
  options: [string, Kind][];
  item: string;
}
const TICKETS: Ticket[] = [
  {
    icon: '🔑',
    who: 'Anna',
    en: tk("I can't log in. It says my password is wrong."),
    options: [
      ["No problem. I'll reset your password and send you a link by email.", 'ok'],
      ['Please restart the printer.', 'fix'],
      ['You must to change the password.', 'grammar'],
    ],
    item: 'password',
  },
  {
    icon: '🐢',
    who: 'Tom',
    en: tk('My computer is very slow today.'),
    options: [
      ["Let's close the programs you don't need and restart the computer.", 'ok'],
      ['Buy a new keyboard.', 'fix'],
      ['Slow computer is not my problem.', 'rude'],
    ],
    item: 'restart',
  },
  {
    icon: '🖨️',
    who: 'Lucy',
    en: tk("The printer doesn't print my document."),
    options: [
      ["Let's check that the printer has paper and is connected to the network.", 'ok'],
      ['Delete the document and write it again.', 'fix'],
      ['The printer are broken always.', 'grammar'],
    ],
    item: 'printer',
  },
  {
    icon: '📶',
    who: 'Sam',
    en: tk("I can't connect to the Wi-Fi."),
    options: [
      ['Click the Wi-Fi icon, choose "Office" and type the Wi-Fi password.', 'ok'],
      ['Turn off your screen.', 'fix'],
      ['Wi-Fi? Ask somebody else.', 'rude'],
    ],
    item: 'wifi',
  },
  {
    icon: '🗑️',
    who: 'Maria',
    en: tk('I deleted an important file by mistake!'),
    options: [
      ["Don't worry. We make a backup every night, so I can get it back.", 'ok'],
      ['Install a new app.', 'fix'],
      ['Why you delete it?', 'grammar'],
    ],
    item: 'backup',
  },
  {
    icon: '🎧',
    who: 'David',
    en: tk('Nobody can hear me in the online meeting.'),
    options: [
      ["Check that your headset is plugged in and your microphone isn't muted.", 'ok'],
      ['Change your password.', 'fix'],
      ['Speak louder, then!', 'rude'],
    ],
    item: 'headset',
  },
  {
    icon: '⚠️',
    who: 'Emma',
    en: tk('There is an error message on my screen.'),
    options: [
      ['Can you read me the error message, please?', 'ok'],
      ['Unplug the server.', 'fix'],
      ['Read me it now.', 'rude'],
    ],
    item: 'error-message',
  },
  {
    icon: '🔋',
    who: 'Leo',
    en: tk('My laptop turns off after ten minutes.'),
    options: [
      ['The battery is probably low. Please plug in the charger.', 'ok'],
      ['Open a new folder.', 'fix'],
      ['Your laptop are very old.', 'grammar'],
    ],
    item: 'charger',
  },
  {
    icon: '🎣',
    who: 'Nina',
    en: tk('I got a strange email that asks for my password.'),
    options: [
      ["Don't click the link and never send your password. Delete the email, please.", 'ok'],
      ['Send them your password, it is OK.', 'fix'],
      ['That is a stupid question.', 'rude'],
    ],
    item: 'email',
  },
  {
    icon: '🔄',
    who: 'Paul',
    en: tk('My computer wants to install an update now.'),
    options: [
      ['Save your work first, then install the update.', 'ok'],
      ['Never install updates.', 'fix'],
      ['You should installing it.', 'grammar'],
    ],
    item: 'update',
  },
];
const KIND_TIP: Record<Exclude<Kind, 'ok'>, string> = {
  fix: tk("That won't fix the problem. Think about what is really wrong."),
  rude: tk('That sounds rude. Be kind to your colleague: "Let\'s…", "Please…", "Don\'t worry".'),
  grammar: tk('There is a grammar mistake in that sentence.'),
};

type Done = (correct: number, total: number, wrong: string[]) => void;

function HelpDesk({ onDone }: { onDone: Done }) {
  const t = useT();
  const noTr = useLang((s) => s.lang === 'en');
  const [qs] = useState(() => shuffle(TICKETS).slice(0, ROUND).map((q) => ({ ...q, options: shuffle(q.options) })));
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
  const kind = picked !== null ? q.options[picked]![1] : null;
  return (
    <div className="space-y-3">
      <div className="text-xs text-gray-500">{t('Ticket {n} of {total}', { n: i + 1, total: qs.length })}</div>
      <div className="flex items-start gap-3 rounded-xl bg-indigo-50 p-3">
        <span className="text-4xl">{q.icon}</span>
        <div>
          <div className="text-xs font-semibold text-indigo-700">#{100 + i} · {q.who}</div>
          <p className="text-base font-medium" dir="ltr">
            “{q.en}”{' '}
            <button type="button" onClick={() => say(q.en)} className="text-xs" aria-label={t('Listen')}>
              🔊
            </button>
          </p>
          {!noTr && t(q.en) !== q.en ? <p className="text-xs text-gray-600">{t(q.en)}</p> : null}
          <p className="mt-1 text-xs text-gray-600">{t('You are IT support. What do you answer?')}</p>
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
          {kind === 'ok' ? <div className="rounded-lg bg-green-50 px-3 py-2 text-sm font-semibold">✓ {t('Problem solved! {name} is happy.', { name: q.who })}</div> : <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">{t(KIND_TIP[kind as Exclude<Kind, 'ok'>])}</div>}
          <button type="button" onClick={next} className="min-h-11 w-full rounded-lg bg-indigo-600 text-sm font-semibold text-white">
            {i + 1 >= qs.length ? t('Finish') : t('Next')} →
          </button>
        </div>
      ) : null}
    </div>
  );
}

// ---------------------------------------------------------------- 🐞 bug hunt
/** A work sentence with one wrong word: [words, index of the wrong one, the right word, item id]. */
const BUGS: [string, number, string, string][] = [
  ['Yesterday I fix the login bug.', 2, 'fixed', 'fix'],
  ["The Pay button don't work on phones.", 3, "doesn't", 'bug'],
  ['Please restart you computer.', 2, 'your', 'restart'],
  ['The website is very slowly today.', 4, 'slow', 'website'],
  ['She have a new laptop.', 1, 'has', 'laptop'],
  ['I sended the report to Ken.', 1, 'sent', 'email'],
  ['We have a meeting in Monday.', 4, 'on', 'meeting'],
  ['Save the file before you closes it.', 5, 'close', 'save'],
  ['The tester founded three bugs.', 2, 'found', 'tester'],
  ['Never share you password.', 2, 'your', 'password'],
  ['There is two bugs in the app.', 1, 'are', 'bug'],
  ['The deadline is in Friday.', 3, 'on', 'deadline'],
  ['Can you sends me the file?', 2, 'send', 'file'],
  ['He work in the IT team.', 1, 'works', 'team-lead'],
];
function BugHunt({ onDone }: { onDone: Done }) {
  const t = useT();
  const [qs] = useState(() => shuffle(BUGS).slice(0, ROUND));
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [wrong, setWrong] = useState<string[]>([]);
  const [text, bad, fix, item] = qs[i]!;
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
      <div className="text-xs text-gray-500">{t('Bug {n} of {total}', { n: i + 1, total: qs.length })}</div>
      <div className="rounded-xl bg-amber-50 p-3">
        <p className="text-xs text-gray-600">🐞 {t('There is one wrong word in this sentence. Tap it!')}</p>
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
            <b>{picked === bad ? `✓ ${t('Bug found!')}` : `✗ ${t('Not this one.')}`}</b>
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

// ---------------------------------------------------------------- 🗣️ stand-up
type Part = 'yesterday' | 'today' | 'blocker' | 'help';
const PART_LABEL: Record<Part, string> = {
  yesterday: tk('What did you do yesterday?'),
  today: tk('What will you do today?'),
  blocker: tk('Is anything blocking you?'),
  help: tk('Ask for help or offer help.'),
};
const STANDUP: [Part, string, string][] = [
  ['yesterday', 'Yesterday I tested the booking page.', 'test'],
  ['yesterday', 'Yesterday I fixed two small bugs.', 'fix'],
  ['yesterday', 'Yesterday I wrote a bug report.', 'bug'],
  ['today', "Today I'm going to update the app.", 'update'],
  ['today', 'Today I will help Tom with the printers.', 'printer'],
  ['today', "Today I'm going to test the Pay button.", 'test'],
  ['blocker', "I'm blocked because the server is down.", 'server'],
  ['blocker', 'Nothing is blocking me right now.', 'stand-up'],
  ['help', 'Can anyone help me with the database?', 'database'],
  ['help', 'I can help you after lunch.', 'colleague'],
];
function standupRound() {
  const pick = (p: Part) => shuffle(STANDUP.filter((s) => s[0] === p))[0]!;
  const first = (['yesterday', 'today', 'blocker', 'help'] as Part[]).map(pick);
  const extra = shuffle(STANDUP.filter((s) => !first.includes(s)))[0]!;
  return [...first, extra];
}
function StandUp({ onDone }: { onDone: Done }) {
  const t = useT();
  const [qs] = useState(standupRound);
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
      const right = p.map((x) => words[x]).join(' ') === text;
      if (right) setScore((s) => s + 1);
      else setWrong((w) => [...w, item]);
      say(text);
    }
  };
  const next = () => {
    if (i + 1 >= qs.length) return onDone(score, qs.length, wrong);
    const n = qs[i + 1]!;
    setI(i + 1);
    setPlaced([]);
    setTiles(shuffle(n[1].split(' ').map((w, k) => ({ w, k }))));
  };
  return (
    <div className="space-y-3">
      <div className="text-xs text-gray-500">{t('Stand-up {n} of {total}', { n: i + 1, total: qs.length })} · 9:30 ☕</div>
      <div className="rounded-xl bg-emerald-50 p-3">
        <p className="text-sm font-semibold">🧑‍💼 Ken: {t(PART_LABEL[part])}</p>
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

// ---------------------------------------------------------------- registration
const REASONS = ["I'm good at computers.", 'I like solving problems.', 'I want to build apps and websites.', 'I like helping people.'];

function Register({ onDone }: { onDone: (job: CareerId) => void }) {
  const t = useT();
  const name = useProfile((s) => s.profile?.name) ?? '';
  const [job, setJob] = useState<CareerId | null>(null);
  const [why, setWhy] = useState<string | null>(null);
  const [start, setStart] = useState<string | null>(null);
  const greet = "Hello! I'm Grace, the career advisor. Which job would you like to try?";
  if (!job)
    return (
      <div className="space-y-3 py-2">
        <div className="flex items-start gap-2 rounded-xl bg-indigo-50 p-3 text-sm">
          <span className="text-2xl">👩🏾‍💼</span>
          <div>
            <p dir="ltr">
              “{greet}”{' '}
              <button type="button" onClick={() => say(greet, 'en-GB')} className="text-xs" aria-label={t('Listen')}>
                🔊
              </button>
            </p>
            <p className="mt-1 text-xs text-gray-600">{t('Choose a career. Its tasks appear in your passport, with a rank from Intern to Tech Lead.')}</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {(Object.keys(CAREER_INFO) as CareerId[]).map((j) => (
            <button key={j} type="button" onClick={() => setJob(j)} className="flex min-h-20 flex-col items-center justify-center rounded-xl border-2 border-indigo-400 bg-white p-2 shadow-sm">
              <span className="text-3xl">{CAREER_INFO[j].icon}</span>
              <b className="text-sm">{t(CAREER_INFO[j].name)}</b>
              <span className="text-[11px] text-indigo-700">{t('Open now')}</span>
            </button>
          ))}
          {CAREER_SOON.map((c) => (
            <div key={c.name} className="flex min-h-20 flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 p-2 opacity-70">
              <span className="text-3xl grayscale">{c.icon}</span>
              <b className="text-sm text-gray-600">{t(c.name)}</b>
              <span className="text-[11px] text-gray-500">{t('Coming soon')}</span>
            </div>
          ))}
        </div>
      </div>
    );
  const ready = why && start;
  return (
    <div className="space-y-3 py-2">
      <button type="button" onClick={() => setJob(null)} className="text-xs text-blue-700 hover:underline">
        ← {t('Back')}
      </button>
      <div className="rounded-xl border-2 border-indigo-200 bg-white p-3 text-sm" dir="ltr">
        <div className="mb-2 text-center text-xs font-bold tracking-wide text-indigo-700">CAREER REGISTRATION FORM</div>
        <div className="flex justify-between border-b py-1.5">
          <span className="text-gray-500">Name</span>
          <b>{name || '—'}</b>
        </div>
        <div className="flex justify-between border-b py-1.5">
          <span className="text-gray-500">Career</span>
          <b>
            {CAREER_INFO[job].icon} {CAREER_INFO[job].name}
          </b>
        </div>
        <div className="border-b py-1.5">
          <div className="text-gray-500">Why do you want to work in {CAREER_INFO[job].name}?</div>
          <div className="mt-1 grid gap-1">
            {REASONS.map((r) => (
              <button key={r} type="button" onClick={() => (setWhy(r), say(r))} className={`min-h-10 rounded-lg border-2 px-2 text-start ${why === r ? 'border-indigo-500 bg-indigo-50' : 'bg-white'}`}>
                {r}
              </button>
            ))}
          </div>
        </div>
        <div className="py-1.5">
          <div className="text-gray-500">When can you start?</div>
          <div className="mt-1 flex gap-1.5">
            {['Today', 'Tomorrow', 'Next Monday'].map((d) => (
              <button key={d} type="button" onClick={() => setStart(d)} className={`min-h-10 flex-1 rounded-lg border-2 px-2 ${start === d ? 'border-indigo-500 bg-indigo-50' : 'bg-white'}`}>
                {d}
              </button>
            ))}
          </div>
        </div>
      </div>
      <p className="text-xs text-gray-600">{t('Read the form in English, then sign it.')}</p>
      <button type="button" disabled={!ready} onClick={() => onDone(job)} className="min-h-12 w-full rounded-xl bg-indigo-600 text-sm font-bold text-white disabled:opacity-40">
        ✍️ {t('Sign and register')}
      </button>
    </div>
  );
}

// ---------------------------------------------------------------- the tab
type Game = 'helpdesk' | 'bug' | 'standup';
const GAMES: { id: Game; icon: string; title: string; desc: string; color: string }[] = [
  { id: 'helpdesk', icon: '🎧', title: tk('Help desk'), desc: tk('Colleagues have computer problems. Choose the right and polite answer.'), color: 'border-indigo-300 bg-indigo-50' },
  { id: 'bug', icon: '🐞', title: tk('Bug hunt'), desc: tk('Find the wrong word in each work sentence.'), color: 'border-amber-300 bg-amber-50' },
  { id: 'standup', icon: '🗣️', title: tk('Stand-up meeting'), desc: tk('Tell the team about yesterday, today and problems: put the words in order.'), color: 'border-emerald-300 bg-emerald-50' },
];

export default function CareerActivity(_: { content: AreaContentDto }) {
  const t = useT();
  const serverJob = useJourney((s) => s.view?.state.career);
  const done = useJourney((s) => s.view?.state.done) ?? [];
  const [localJob, setLocalJob] = useState<CareerId | null>(null);
  const job = serverJob ?? localJob;
  const [game, setGame] = useState<Game | null>(null);
  const [round, setRound] = useState(0);
  const [result, setResult] = useState<{ game: Game; correct: number; total: number; xp: number; coins: number; capped: boolean } | null>(null);

  const register = (j: CareerId) => {
    track('career_register', { job: j });
    flush();
    setLocalJob(j);
    say(`Welcome to the ${CAREER_INFO[j].name} team! Your first tasks are waiting for you.`, 'en-GB');
  };
  const finish = (g: Game) => async (correct: number, total: number, wrong: string[]) => {
    let r = { xp: 0, coins: 0, capped: false };
    try {
      const res = await sendAreaQuiz('career', correct, total, wrong);
      r = res;
      if (res.badge) useArea.getState().showBadge(res.badge);
      void useProfile.getState().refresh();
    } catch {
      /* offline: no reward */
    }
    track(`career_it_${g}_done`, { correct, total, pass: correct >= PASS });
    flush();
    setResult({ game: g, correct, total, ...r });
  };
  const play = (g: Game) => {
    setGame(g);
    setResult(null);
    setRound((n) => n + 1);
  };

  if (!job) return <Register onDone={register} />;

  if (result) {
    const pass = result.correct >= PASS;
    return (
      <div className="py-6 text-center">
        <div className="text-4xl">{result.correct === result.total ? '🏆' : pass ? '🎉' : '💪'}</div>
        <p className="mt-2 text-lg font-bold">{t('{score} / {total} correct', { score: result.correct, total: result.total })}</p>
        <p className="text-sm">{pass ? t('Task passed! Well done.') : t('You need {n} right to pass. Try again!', { n: PASS })}</p>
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
        {game === 'helpdesk' ? <HelpDesk key={round} onDone={finish('helpdesk')} /> : game === 'bug' ? <BugHunt key={round} onDone={finish('bug')} /> : <StandUp key={round} onDone={finish('standup')} />}
      </div>
    );

  const rank = careerRank(job, done);
  const steps = careerSteps(job);
  const ken = stepById('c-it-firstday');
  return (
    <div className="space-y-3 py-2">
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
      {GAMES.map((g) => (
        <button key={g.id} type="button" onClick={() => play(g.id)} className={`flex min-h-16 w-full items-center gap-3 rounded-xl border-2 px-3 py-2 text-start ${g.color}`}>
          <span className="text-3xl">{g.icon}</span>
          <span>
            <b className="block text-sm">{t(g.title)}</b>
            <span className="text-xs text-gray-600">{t(g.desc)}</span>
          </span>
        </button>
      ))}
      <div className="rounded-xl border bg-white p-2">
        <div className="mb-1 text-xs font-semibold text-gray-500">{t('Career tasks')}</div>
        {steps.map((s) => (
          <div key={s.id} className="flex items-center gap-2 py-0.5 text-sm">
            <span>{done.includes(s.id) ? '✅' : '⬜'}</span>
            <span className={done.includes(s.id) ? 'text-gray-400 line-through' : ''}>{stepText(s).title}</span>
          </div>
        ))}
        {ken && !done.includes(ken.id) ? (
          <button type="button" onClick={() => (useArea.getState().setPanel(false), useJourney.getState().go(ken))} className="mt-1 min-h-10 w-full rounded-lg bg-slate-700 text-sm font-semibold text-white">
            🧑‍💻 {t('Talk to Ken, the team lead')}
          </button>
        ) : null}
      </div>
    </div>
  );
}
