import { useState } from 'react';
import { CAREER_INFO, CAREER_SOON, careersOf, type AreaContentDto, type CareerId } from '@es/shared';
import { useT } from '../../../i18n';
import { flush, track } from '../../../net/analytics';
import { useJourney } from '../../../store/journey';
import { useProfile } from '../../../store/profile';
import { say } from '../common';
import { REASONS } from './careerData';
import { JobDesk } from './careerGames';

/**
 * 💼 Career desk (Bright Future Career Centre). Grace's form: pick a job (IT, nurse; more later) → `career_register
 * {job}`; the job's tasks then appear in the passport (shared/journey.ts CAREER_STEPS). You can hold several jobs:
 * a row of job tabs, each with its desk (three solo games, careerGames.tsx), and "+ another job".
 */
function Register({ onDone, have, onBack }: { onDone: (job: CareerId) => void; have: CareerId[]; onBack?: () => void }) {
  const t = useT();
  const name = useProfile((s) => s.profile?.name) ?? '';
  const [job, setJob] = useState<CareerId | null>(null);
  const [why, setWhy] = useState<string | null>(null);
  const [start, setStart] = useState<string | null>(null);
  const greet = "Hello! I'm Grace, the career advisor. Which job would you like to try?";
  if (!job)
    return (
      <div className="space-y-3 py-2">
        {onBack ? (
          <button type="button" onClick={onBack} className="text-xs text-blue-700 hover:underline">
            ← {t('Back')}
          </button>
        ) : null}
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
          {(Object.keys(CAREER_INFO) as CareerId[]).filter((j) => !have.includes(j)).map((j) => (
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
          <div className="text-gray-500">Why do you want to be {job === 'nurse' ? 'a nurse' : `in ${CAREER_INFO[job].name}`}?</div>
          <div className="mt-1 grid gap-1">
            {REASONS[job].map((r) => (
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

export default function CareerActivity(_: { content: AreaContentDto }) {
  const t = useT();
  const st = useJourney((s) => s.view?.state);
  const [local, setLocal] = useState<CareerId[]>([]);
  const jobs = [...new Set([...(st ? careersOf(st) : []), ...local])];
  const [pick, setPick] = useState<CareerId | 'new' | null>(null);
  const current = pick ?? (st?.career && jobs.includes(st.career) ? st.career : jobs[jobs.length - 1]) ?? 'new';

  const register = (j: CareerId) => {
    track('career_register', { job: j });
    flush();
    setLocal((l) => [...l, j]);
    setPick(j);
    say(`Welcome to the ${j === 'nurse' ? 'nursing' : CAREER_INFO[j].name} team! Your first tasks are waiting for you.`, 'en-GB');
  };
  const more = (Object.keys(CAREER_INFO) as CareerId[]).some((j) => !jobs.includes(j));
  if (current === 'new' || !jobs.length) return <Register onDone={register} have={jobs} onBack={jobs.length ? () => setPick(null) : undefined} />;
  return (
    <div>
      {jobs.length > 1 || more ? (
        <div className="flex flex-wrap gap-1.5 pt-2">
          {jobs.map((j) => (
            <button key={j} type="button" onClick={() => setPick(j)} className={`min-h-9 rounded-full border-2 px-3 text-sm ${j === current ? 'border-indigo-600 bg-indigo-600 font-semibold text-white' : 'bg-white'}`}>
              {CAREER_INFO[j].icon} {t(CAREER_INFO[j].name)}
            </button>
          ))}
          {more ? (
            <button type="button" onClick={() => setPick('new')} className="min-h-9 rounded-full border-2 border-dashed border-indigo-300 px-3 text-sm text-indigo-700">
              + {t('Another job')}
            </button>
          ) : null}
        </div>
      ) : null}
      <JobDesk key={current} job={current} />
    </div>
  );
}
