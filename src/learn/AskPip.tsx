import { useEffect, useRef, useState } from 'react';
import { Icon } from '../art/icons';
import { Pip } from '../art/Pip';
import { play } from '../audio/sound';
import { kidSafetyText } from '../kitchen/askKitchen';
import { remoteKitchenEnabled } from '../kitchen/remoteKitchen';
import { narrator } from '../narration/narration';
import { useProgress } from '../progress/store';
import { Button } from '../ui/ui';
import { HearIt, MicButton } from '../ui/voice';

/**
 * Ask Pip: during a lesson, a child can ask Pip a question about it. The question goes to this site's server
 * (api/pip.js), which answers from the lesson's own facts with an AI language model. The child-safety screen runs here
 * first: weight, dieting, worried and medical questions are answered on the device and never sent.
 */
export const PIP_API = '/api/pip';

type Answer = { q: string; text: string; followUps: string[]; local?: boolean };

/** Questions a child might ask about any lesson: some to understand it, some just for fun. */
/** How many question ideas show at once. */
const IDEAS = 4;
/** Pip's follow-ups first (up to 3), then starters, moving along by `shift` each time "More ideas" is tapped. */
export function ideas(followUps: string[], starters: string[], shift: number): string[] {
  const first = [...new Set(followUps)].slice(0, 3);
  const rest = starters.filter((q) => !first.includes(q));
  const n = Math.max(0, IDEAS - first.length) || 1;
  const from = rest.length ? shift % rest.length : 0;
  return [...first, ...[...rest.slice(from), ...rest.slice(0, from)].slice(0, n)];
}

export const STARTERS = [
  'Tell me a fun fact!',
  'Can you say it in a simpler way?',
  'Why does this matter for me?',
  'What’s the weirdest thing about this?',
  'Does this happen to animals too?',
  'What if this didn’t happen at all?',
  'Can you give me a silly example?',
  'Is it the same for grown-ups?',
  'How can I spot this at dinner tonight?',
  'Quiz me with one question!',
];

export async function askPip(lessonId: string, question: string, fetcher: typeof fetch = fetch): Promise<{ ok: true; answer: string; followUps: string[] } | { ok: false; message: string }> {
  const sorry = 'Pip can’t answer right now. Try again later, or ask a grown-up.';
  try {
    const res = await fetcher(PIP_API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ lessonId, question }), signal: AbortSignal.timeout(25_000) });
    const body = (await res.json().catch(() => null)) as { answer?: unknown; followUps?: unknown; error?: { message?: unknown } } | null;
    if (!res.ok || !body || typeof body.answer !== 'string') return { ok: false, message: typeof body?.error?.message === 'string' ? `${body.error.message} You can ask a grown-up too.` : sorry };
    return { ok: true, answer: body.answer, followUps: Array.isArray(body.followUps) ? body.followUps.filter((x): x is string => typeof x === 'string').slice(0, 2) : [] };
  } catch {
    return { ok: false, message: sorry };
  }
}

export function AskPip({ lessonId, lessonTitle }: { lessonId: string; lessonTitle: string }) {
  const progress = useProgress();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [asked, setAsked] = useState<string[]>([]);
  // Only a few question ideas show at once, so the whole panel fits on the screen; "More ideas" shows others.
  const [shift, setShift] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (open) input.current?.focus();
    // Pip's answers are read in the site's voice, made by the site's server: get it ready when the chat opens.
    if (open) narrator.warmUp();
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && close();
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  });
  const close = () => {
    setOpen(false);
    narrator.stop();
    opener.current?.focus();
  };
  const ask = async (q: string) => {
    const question = q.trim().slice(0, 200);
    if (!question || busy) return;
    play('tap');
    setText('');
    setAsked((a) => [...a, question]);
    const safe = kidSafetyText(question);
    if (safe) return setAnswer({ q: question, text: safe, followUps: [], local: true });
    if (!remoteKitchenEnabled()) return setAnswer({ q: question, text: 'Pip can answer questions when the site is online. Ask a grown-up for now!', followUps: [], local: true });
    setBusy(true);
    const r = await askPip(lessonId, question);
    setBusy(false);
    setAnswer(r.ok ? { q: question, text: r.answer, followUps: r.followUps } : { q: question, text: r.message, followUps: [], local: true });
  };

  return (
    <>
      <button ref={opener} type="button" className="ask-pip-open" onClick={() => setOpen(true)} aria-expanded={open} aria-controls="ask-pip">
        <Pip expression="curious" size={44} />
        <span>Pip chatbot</span>
      </button>
      {open && (
        <aside id="ask-pip" className="ask-pip" role="dialog" aria-modal="false" aria-labelledby="ask-pip-title">
          <div className="ask-pip-head">
            <Pip expression={busy ? 'think' : answer ? 'happy' : 'wave'} motion={busy ? 'think' : 'idle'} size={64} />
            <div>
              <h2 id="ask-pip-title">Pip chatbot</h2>
              <p className="ask-pip-sub">Anything about “{lessonTitle}”</p>
            </div>
            <button type="button" className="ask-pip-close" onClick={close} aria-label="Close Pip chatbot">
              <Icon id="close" size={22} />
            </button>
          </div>
          <div className="ask-pip-main">
          {answer ? (
            <div className="ask-pip-answer" aria-live="polite">
              <p className="ask-pip-q">You asked: {answer.q}</p>
              <p className="ask-pip-a">{answer.text}</p>
              <HearIt text={answer.text} auto={progress.settings.autoRead} />
            </div>
          ) : (
            !busy && <p className="ask-pip-hello">Hi! I’m Pip. Tap a question, or ask me your own by typing or talking.</p>
          )}
          {busy && (
            <p className="ask-pip-busy" role="status">
              Pip is thinking…
            </p>
          )}
          </div>
          <div className="ask-pip-chips">
            <span className="ask-pip-ideas">Question ideas</span>
            {ideas(answer?.followUps ?? [], STARTERS.filter((q) => !asked.includes(q)), shift).map((s) => (
              <button key={s} type="button" className="chip" disabled={busy} onClick={() => ask(s)}>
                {s}
              </button>
            ))}
            <button type="button" className="chip ask-pip-more" disabled={busy} onClick={() => setShift((n) => n + IDEAS)}>
              <Icon id="replay" size={16} /> More ideas
            </button>
          </div>
          <form
            className="ask-pip-form"
            onSubmit={(e) => {
              e.preventDefault();
              ask(text);
            }}
          >
            <label className="sr-only" htmlFor="ask-pip-input">
              Your question for Pip
            </label>
            <input ref={input} id="ask-pip-input" value={text} maxLength={200} autoComplete="off" placeholder="Type or talk to Pip…" onChange={(e) => setText(e.target.value)} />
            <MicButton onWords={setText} onAsk={ask} disabled={busy} />
            <Button tone="blue" disabled={!text.trim() || busy} onClick={() => ask(text)}>
              Ask
            </Button>
          </form>
          <p className="ask-pip-privacy">Pip is an AI helper. Your question goes to an AI to answer it and isn’t saved. Don’t type your name or where you live. Pip can make mistakes, so check big questions with a grown-up.</p>
        </aside>
      )}
    </>
  );
}
