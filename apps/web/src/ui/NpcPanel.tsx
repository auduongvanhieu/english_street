import { useEffect, useRef, useState, type FormEvent, type PointerEvent } from 'react';
import { track } from '../net/analytics';
import type { ChatMessage, Correction } from '@es/shared';
import { useGame } from '../store/game';
import { useConversation } from '../store/conversation';
import { useVoice } from '../store/voice';
import { startStt, type SttHandle } from '../voice/stt';
import { usePair } from '../store/pair';
import { INTERACT_RADIUS, PROXIMITY_RADIUS } from '@es/shared';
import { Sheet, SheetHeader } from './Sheet';
import { Subtitled } from './Subtitled';
import { subtitlesOn, useSettings } from '../store/settings';
import { useProfile } from '../store/profile';
import { useLang, useT } from '../i18n';
import { ERROR_TEXT } from '../net/api';
import { usePay } from '../store/pay';
import { useArea } from '../store/area';
import { useJourney } from '../store/journey';
import { careersOf, stepById } from '@es/shared';
import { JobDesk } from './area/activities/careerGames';

/** NPCs whose area activity (the area guide's first tab) is the main thing to do with them. */
const DESK_NPCS: Record<string, string> = { advisor: '💼', techlead: '💻', nurse: '🩺' };

export function NpcPanel() {
  const id = useGame((s) => s.panelNpc);
  const npc = useGame((s) => s.npcs.find((n) => n.id === id));
  const playerName = useGame((s) => s.playerName);
  const closePanel = useGame((s) => s.closePanel);
  const conv = useConversation();
  const voice = useVoice();
  const t = useT();

  // Leaving the panel ends any open session and silences the NPC.
  useEffect(() => {
    if (!id) {
      useConversation.getState().reset();
      useVoice.getState().stop();
    }
  }, [id]);

  if (!npc) return null;

  const close = async () => {
    voice.stop();
    await conv.end();
    if (!useConversation.getState().summary) closePanel();
  };

  return (
    <Sheet onClose={() => void close()} label={t('Talking to {name}', { name: npc.name })}>
        <SheetHeader>
          <div>
            <h2 className="text-lg font-bold leading-tight">{npc.name}</h2>
            <p className="text-xs text-gray-500">{npc.role}</p>
          </div>
          <div className="flex items-center gap-1">
            {voice.ttsSupported && (
              <button
                type="button"
                onClick={() => voice.setMuted(!voice.muted)}
                className="rounded-lg px-2 py-1 text-sm text-gray-500 hover:bg-gray-100"
                title={voice.muted ? t('Unmute NPC voice') : t('Mute NPC voice')}
                aria-label={voice.muted ? t('Unmute') : t('Mute')}
              >
                {voice.muted ? '🔇' : '🔊'}
              </button>
            )}
            <button type="button" onClick={close} className="min-h-9 min-w-9 rounded-lg px-2 py-1 text-sm text-gray-500 hover:bg-gray-100" aria-label={t('Close')}>
              ✕ <span className="hidden sm:inline">Esc</span>
            </button>
          </div>
        </SheetHeader>

        {conv.summary ? (
          <Summary onClose={() => { conv.reset(); closePanel(); }} />
        ) : conv.state ? (
          <Chat npcId={npc.id} lang={npc.voice} />
        ) : (
          <Menu npcId={npc.id} greeting={npc.greeting} quests={npc.quests} pairQuests={npc.pairQuests} playerName={playerName} />
        )}
    </Sheet>
  );
}

// ---------------------------------------------------------------- Menu
/** Amara (City Hospital): the nurse games right here once you are a nurse; before that, the way to the Career Centre. */
function NurseDesk() {
  const t = useT();
  const st = useJourney((s) => s.view?.state);
  const [open, setOpen] = useState(false);
  const nurse = !!st && careersOf(st).includes('nurse');
  if (open && nurse) return <div className="mb-4 rounded-xl border p-2"><JobDesk job="nurse" onBack={() => setOpen(false)} /></div>;
  const reg = stepById('a-career-register');
  return (
    <button
      type="button"
      onClick={() => (nurse ? setOpen(true) : reg && (useGame.getState().closePanel(), useJourney.getState().go(reg)))}
      className="mb-4 flex min-h-12 w-full items-center gap-2 rounded-xl bg-teal-600 px-4 py-2 text-start text-sm font-semibold text-white"
    >
      <span className="text-xl">🩺</span>
      {nurse ? t('Nurse work: ward round, patient chart, handover') : t('Want to work here? Register as a nurse at the Career Centre')}
    </button>
  );
}

function Menu({ npcId, greeting, quests, pairQuests, playerName }: { npcId: string; greeting: string; quests: { id: string; title: string; level: string }[]; pairQuests: { id: string; title: string; level: string; roles: { id: string; label: string }[] }[]; playerName: string }) {
  const { start, loading, error } = useConversation();
  const t = useT();
  const pair = usePair();
  const closePanel = useGame((s) => s.closePanel);
  const [picking, setPicking] = useState<string | null>(null);
  const players = useGame((s) => s.players);
  const me = useGame((s) => (s.sessionId ? s.players[s.sessionId] : null));
  const nearby = me ? Object.values(players).filter((p) => p.id !== me.id && Math.hypot(p.x - me.x, p.z - me.z) <= PROXIMITY_RADIUS + INTERACT_RADIUS) : [];
  return (
    <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-5">
      <p className="mb-4 rounded-xl bg-blue-50 px-4 py-3 text-blue-900" dir="ltr">“{greeting}”</p>
      {npcId === 'nurse' ? (
        <NurseDesk />
      ) : DESK_NPCS[npcId] ? (
        <button type="button" onClick={() => (closePanel(), useArea.getState().setPanel(true, 'activity'))} className="mb-4 flex min-h-12 w-full items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-start text-sm font-semibold text-white">
          <span className="text-xl">{DESK_NPCS[npcId]}</span>
          {npcId === 'advisor' ? t('Career desk: register for a job') : npcId === 'nurse' ? t('Nurse work: ward round, patient chart, handover') : t('Work with the IT team: help desk, bug hunt, stand-up')}
        </button>
      ) : null}
      <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">{t('Quests')}</h3>
      <ul className="space-y-2">
        {quests.map((q) => (
          <li key={q.id} className="flex items-center justify-between rounded-lg border px-3 py-2">
            <span>
              <span className="mr-2 rounded bg-gray-100 px-1.5 py-0.5 font-mono text-xs">{q.level}</span>
              <span dir="ltr">{q.title}</span>
            </span>
            <button type="button" disabled={loading} onClick={() => start(npcId, q.id, playerName)} className="min-h-10 rounded-lg bg-blue-600 px-3 py-1 text-sm font-medium text-white disabled:opacity-50">
              {t('Start')}
            </button>
          </li>
        ))}
      </ul>
      {pairQuests.length > 0 && (
        <>
          <h3 className="mb-2 mt-4 text-xs font-semibold uppercase tracking-wide text-gray-500">{t('Pair quests (with another player)')}</h3>
          <ul className="space-y-2">
            {pairQuests.map((q) => (
              <li key={q.id} className="rounded-lg border px-3 py-2">
                <div className="flex items-center justify-between">
                  <span>
                    <span className="mr-2 rounded bg-gray-100 px-1.5 py-0.5 font-mono text-xs">{q.level}</span>
                    👥 {q.title}
                  </span>
                  <button type="button" disabled={!!pair.pendingTo} onClick={() => setPicking(picking === q.id ? null : q.id)} className="rounded-lg bg-purple-600 px-3 py-1 text-sm font-medium text-white disabled:opacity-50">
                    {pair.pendingTo ? t('Waiting…') : t('Invite')}
                  </button>
                </div>
                {picking === q.id && (
                  <div className="mt-2 text-sm">
                    {nearby.length === 0 ? (
                      <p className="text-gray-500">{t('No other player nearby. Ask someone to walk over here first.')}</p>
                    ) : (
                      <ul className="space-y-1">
                        {nearby.map((p) => (
                          <li key={p.id} className="flex items-center justify-between rounded bg-gray-50 px-2 py-1">
                            <span>{p.name}</span>
                            <button
                              type="button"
                              onClick={() => {
                                pair.invitePlayer({ id: p.id, name: p.name }, q.id, q.title, q.roles[1]?.label ?? 'partner');
                                setPicking(null);
                                closePanel();
                              }}
                              className="rounded bg-purple-600 px-2 py-0.5 text-xs text-white"
                            >
                              {t('Invite as {role}', { role: q.roles[1]?.label ?? '' })}
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
      <button type="button" disabled={loading} onClick={() => start(npcId, null, playerName)} className="mt-3 w-full rounded-lg border px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-50">
        💬 {t('Just chat (no quest)')}
      </button>
      {error && <p className="mt-2 text-sm text-red-600">{t('Could not start: {error}', { error })}</p>}
    </div>
  );
}

// ---------------------------------------------------------------- Chat
function Chat({ npcId, lang }: { npcId: string; lang: string }) {
  const { state, lastTurn, loading, error, send } = useConversation();
  const voice = useVoice();
  const t = useT();
  const [text, setText] = useState('');
  const [sttError, setSttError] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const stt = useRef<SttHandle | null>(null);
  const spokeUpTo = useRef(0);
  const fromVoice = useRef(false);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, [state?.messages.length, loading]);
  useEffect(() => {
    if (!loading) inputRef.current?.focus();
  }, [loading]);

  // Voice the newest NPC line (greeting on start, then every reply).
  const msgCount = state?.messages.length ?? 0;
  useEffect(() => {
    if (!state) return;
    const last = state.messages[state.messages.length - 1];
    if (msgCount > spokeUpTo.current && last?.role === 'assistant') {
      spokeUpTo.current = msgCount;
      useVoice.getState().speakAs(npcId, last.content, lang);
    }
  }, [state, msgCount, npcId, lang]);

  // Stop any recognition when the chat unmounts.
  useEffect(() => () => stt.current?.abort(), []);
  /** Current mic run; cleared when a message is sent so late results are ignored. */
  const sttRun = useRef<object | null>(null);
  const micMode = useSettings((s) => s.micMode);

  if (!state) return null;

  function submit(e: FormEvent) {
    e.preventDefault();
    const msg = text.trim();
    if (!msg || loading) return;
    // sending while the mic is on: turn it off and drop anything it would still transcribe
    if (stt.current) {
      sttRun.current = null;
      stt.current.abort();
    }
    setText('');
    const src = fromVoice.current ? 'voice' : 'text';
    fromVoice.current = false;
    void send(msg, src);
  }

  // --- mic: tap to start / tap again to stop (default), or hold while speaking (Settings) ---
  function micDown(e: PointerEvent<HTMLButtonElement>) {
    if (micMode !== 'hold') return;
    e.preventDefault();
    if (stt.current || loading) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    micStart();
  }
  function micClick() {
    if (micMode !== 'tap') return;
    if (stt.current) micStop();
    else if (!loading) micStart();
  }
  function micStart() {
    setSttError(null);
    voice.stop(); // don't transcribe the NPC's own voice
    const base = text.trim();
    track('stt_used');
    const run = {};
    sttRun.current = run;
    const live = () => sttRun.current === run;
    stt.current = startStt({
      lang: 'en-US',
      onInterim: (s) => live() && setText(base ? `${base} ${s}` : s),
      onFinal: (s) => {
        if (!live()) return;
        setText(base ? `${base} ${s}` : s);
        fromVoice.current = true;
      },
      onError: (code) => {
        if (!live()) return;
        if (code !== 'aborted' && code !== 'no-speech') setSttError(code === 'not-allowed' ? t('Microphone permission denied') : t('Speech recognition error: {code}', { code }));
        if (code === 'no-speech') setSttError(micMode === 'hold' ? t('No speech detected. Hold the mic and speak clearly.') : t('No speech detected. Tap the mic and speak clearly.'));
      },
      onEnd: () => {
        stt.current = null;
        voice.setListening(false);
        inputRef.current?.focus();
      },
    });
    if (stt.current) voice.setListening(true);
    else setSttError(t('Voice input is not supported in this browser (try Chrome or Edge).'));
  }
  function micUp() {
    if (micMode === 'hold') micStop();
  }
  function micStop() {
    stt.current?.stop();
  }

  return (
    <>
      {state.goals.length > 0 && (
        <div className="es-goals flex flex-wrap gap-1.5 border-b px-4 py-2">
          {state.goals.map((g) => {
            const done = state.goalsDone.includes(g.id);
            return (
              <span key={g.id} className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs ${done ? 'bg-green-100 text-green-800 line-through' : 'bg-gray-100 text-gray-700'}`}>
                {done ? '✓ ' : '○ '}
                <span dir="ltr">{g.desc}</span>
              </span>
            );
          })}
          <span className="ml-auto self-center text-xs text-gray-400">
            {state.turns}/{state.maxTurns}
          </span>
        </div>
      )}

      <div ref={listRef} className="es-chat-list flex-1 space-y-3 overflow-y-auto px-4 py-3">
        {state.messages.map((m, i) => (
          <Bubble key={i} m={m} lang={lang} npcId={npcId} onReplay={m.role === 'assistant' && voice.ttsSupported ? () => useVoice.getState().speakAs(npcId, m.content, lang) : undefined} />
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="rounded-2xl rounded-bl-sm bg-gray-100 px-3 py-2 text-sm text-gray-400">…</div>
          </div>
        )}
        {lastTurn?.hint && !loading && (
          <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
            💡 <b>{t('Hint:')}</b> {lastTurn.hint}
          </div>
        )}
        {error && <p className="text-sm text-red-600">{t('Error: {error}', { error })}</p>}
        {error && error === t(ERROR_TEXT.daily_quota_exhausted!) ? <MoreTurns /> : null}
        {sttError && <p className="text-sm text-red-600">{sttError}</p>}
      </div>

      <form onSubmit={submit} className="flex gap-2 border-t p-3">
        {voice.sttSupported && (
          <button
            type="button"
            onPointerDown={micDown}
            onPointerUp={micUp}
            onPointerCancel={micUp}
            onPointerLeave={micUp}
            onClick={micClick}
            disabled={loading || state.finished}
            aria-label={micMode === 'hold' ? t('Hold to talk') : voice.listening ? t('Tap to stop') : t('Tap to talk')}
            title={micMode === 'hold' ? t('Hold to talk (release to stop)') : voice.listening ? t('Tap to stop') : t('Tap to talk, tap again to stop')}
            className={`min-h-11 min-w-11 select-none rounded-lg px-3 py-2 text-lg touch-none ${voice.listening ? 'animate-pulse bg-red-500 text-white' : 'bg-gray-100 hover:bg-gray-200'} disabled:opacity-50`}
          >
            🎤
          </button>
        )}
        <input
          ref={inputRef}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            fromVoice.current = false;
          }}
          placeholder={state.finished ? t('Conversation finished') : voice.listening ? t('Listening…') : voice.sttSupported ? (micMode === 'hold' ? t('Type, or hold 🎤 to speak…') : t('Type, or tap 🎤 to speak…')) : t('Type in English…')}
          disabled={loading || state.finished}
          maxLength={500}
          enterKeyHint="send"
          name="es-chat"
          autoComplete="off"
          autoCorrect="on"
          autoCapitalize="sentences"
          className="min-h-11 flex-1 rounded-lg border px-3 py-2 text-base disabled:bg-gray-50 sm:text-sm"
        />
        <button type="submit" disabled={loading || state.finished || !text.trim()} className="min-h-11 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50">
          {t('Send')}
        </button>
      </form>
    </>
  );
}

function Bubble({ m, onReplay, lang, npcId }: { m: ChatMessage; onReplay?: () => void; lang: string; npcId: string }) {
  const mine = m.role === 'user';
  const t = useT();
  const pref = useSettings((s) => s.subtitles);
  const level = useProfile((p) => p.profile?.cefrLevel);
  const learner = useLang((s) => s.lang);
  const showVi = !mine && learner !== 'en' && subtitlesOn(pref, level);
  const viFallback = useConversation((c) => c.vi[m.content]);
  const translate = useConversation((c) => c.translate);
  useEffect(() => {
    if (showVi && !m.content_tr && !viFallback) void translate(m.content);
  }, [showVi, m.content, m.content_tr, viFallback, translate]);
  return (
    <div className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
      <div className="max-w-[85%]">
        <div className={`flex items-start gap-1 rounded-2xl px-3 py-2 text-sm ${mine ? 'rounded-br-sm bg-blue-600 text-white' : 'rounded-bl-sm bg-gray-100 text-gray-900'}`}>
          {mine ? <span dir="ltr">{m.content}</span> : <Subtitled text={m.content} vi={m.content_tr ?? viFallback} showVi={showVi} lang={lang} npcId={npcId} onTranslate={() => void translate(m.content)} />}
          {onReplay && (
            <button type="button" onClick={onReplay} className="ml-1 shrink-0 opacity-50 hover:opacity-100" aria-label={t('Replay')} title={t('Listen again')}>
              🔊
            </button>
          )}
        </div>
        {m.corrections?.map((c, i) => (
          <CorrectionNote key={i} c={c} />
        ))}
        {m.goalsCompleted && m.goalsCompleted.length > 0 && (
          <div className="mt-1 text-right text-xs text-green-700">✓ {m.goalsCompleted.length > 1 ? t('goals completed') : t('goal completed')}</div>
        )}
      </div>
    </div>
  );
}

function CorrectionNote({ c }: { c: Correction }) {
  const [open, setOpen] = useState(false);
  return (
    <button type="button" onClick={() => setOpen((o) => !o)} className="mt-1 block w-full rounded-lg border border-amber-200 bg-amber-50 px-2 py-1 text-left text-xs text-amber-900">
      💡 <span dir="ltr"><span className="line-through opacity-60">{c.original}</span> → <b>{c.corrected}</b></span>
      {open && <div className="mt-1 text-amber-800">{c.explanation}</div>}
    </button>
  );
}

// ---------------------------------------------------------------- Summary
function Summary({ onClose }: { onClose: () => void }) {
  const summary = useConversation((s) => s.summary);
  const t = useT();
  if (!summary) return null;
  const title = summary.status === 'completed' ? `🎉 ${t('Quest complete!')}` : summary.status === 'failed' ? `⏱️ ${t('Out of turns')}` : `👋 ${t('Quest left')}`;
  return (
    <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">
      <div className="text-center">
        <h3 className="text-xl font-bold">{title}</h3>
        <div className="mt-1 text-4xl font-black text-blue-600">{summary.score}</div>
        <p className="text-sm text-gray-500">
          {t('{done}/{total} goals · {turns} turns · +{xp} XP · +{coins} coins', { done: summary.goalsDone.length, total: summary.goalsTotal, turns: summary.turns, xp: summary.reward.xp, coins: summary.reward.coins })}
        </p>
      </div>
      {summary.corrections.length > 0 && (
        <section>
          <h4 className="mb-1 text-xs font-semibold uppercase tracking-wide text-gray-500">{t('Corrections')}</h4>
          <ul className="space-y-1 text-sm">
            {summary.corrections.map((c, i) => (
              <li key={i} className="rounded-lg bg-amber-50 px-3 py-2">
                <span dir="ltr"><span className="line-through opacity-60">{c.original}</span> → <b>{c.corrected}</b></span>
                <div className="text-xs text-amber-800">{c.explanation}</div>
              </li>
            ))}
          </ul>
        </section>
      )}
      {summary.vocab.length > 0 && (
        <section>
          <h4 className="mb-1 text-xs font-semibold uppercase tracking-wide text-gray-500">{t('New words')}</h4>
          <ul className="space-y-1 text-sm">
            {summary.vocab.map((v, i) => (
              <li key={i} className="rounded-lg bg-green-50 px-3 py-2">
                <b dir="ltr">{v.word}</b> — {v.meaning}
                <div className="text-xs italic text-green-800" dir="ltr">{v.example}</div>
              </li>
            ))}
          </ul>
        </section>
      )}
      <button type="button" onClick={onClose} className="min-h-12 w-full rounded-lg bg-blue-600 py-2 font-semibold text-white">
        {t('Back to the street')}
      </button>
    </div>
  );
}

/** Today's free NPC turns are used up: buy more with 💎 gems (or get gems first). */
function MoreTurns() {
  const t = useT();
  const gems = useProfile((s) => s.profile?.gems ?? 0);
  const gem = usePay((s) => s.gem);
  const payOn = usePay((s) => !!s.info?.enabled);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  useEffect(() => void usePay.getState().loadGems(), []);
  const pack = gem?.turnPack ?? { turns: 20, gems: 20 };
  if (gems < pack.gems)
    return payOn || gems > 0 ? (
      <button type="button" onClick={() => useGame.getState().setUiPanel('topup')} className="min-h-11 w-full rounded-xl border border-sky-300 bg-sky-50 px-3 text-sm font-semibold text-sky-800">
        💎 {t('Get gems to keep talking ({n} turns · {g} gems)', { n: pack.turns, g: pack.gems })}
      </button>
    ) : null;
  return (
    <div className="space-y-1">
      <button
        type="button"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          try {
            const n = await usePay.getState().buyTurns();
            setMsg(t('+{n} NPC turns! Send your message again.', { n }));
          } catch (e) {
            setMsg((e as Error).message);
          } finally {
            setBusy(false);
          }
        }}
        className="min-h-11 w-full rounded-xl bg-sky-600 px-3 text-sm font-semibold text-white disabled:opacity-50"
      >
        {t('Buy {n} more turns · {g} 💎', { n: pack.turns, g: pack.gems })}
      </button>
      {msg ? <p className="text-center text-xs text-emerald-700">{msg}</p> : null}
    </div>
  );
}
