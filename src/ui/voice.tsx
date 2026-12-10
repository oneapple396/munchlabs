import { useEffect, useRef, useState } from 'react';
import { Icon } from '../art/icons';
import { narrator, useNarration } from '../narration/narration';
import { canListen, listen, prepareListening, type Listening } from '../voice/listen';
import { setSound } from './ui';

/**
 * The microphone button next to a question box. Tapping it listens for one question; the words appear in the box as
 * the child speaks, and the question is asked when they stop. Hidden where the browser can't listen.
 */
export function MicButton({ onWords, onAsk, disabled }: { onWords: (text: string) => void; onAsk: (text: string) => void; disabled?: boolean }) {
  const [state, setState] = useState<'idle' | 'starting' | 'listening'>('idle');
  const [note, setNote] = useState<string | null>(null);
  const session = useRef<Listening | null>(null);
  useEffect(() => {
    prepareListening();
    return () => session.current?.stop();
  }, []);
  if (!canListen()) return null;
  const start = async () => {
    if (state !== 'idle') {
      session.current?.stop();
      return;
    }
    narrator.stop();
    setNote(null);
    setState('starting');
    session.current = await listen({
      onStart: (local) => {
        setState('listening');
        setNote(local ? 'Listening… Your voice stays on this device.' : 'Listening… Your browser turns your voice into words, and some browsers use their own service for this.');
      },
      onWords: onWords,
      onDone: (text) => {
        setState('idle');
        session.current = null;
        setNote(null);
        if (text) onAsk(text);
      },
      onError: (message) => {
        setState('idle');
        session.current = null;
        setNote(message);
      },
    });
    if (!session.current) setState('idle');
  };
  const on = state !== 'idle';
  return (
    <>
      <button type="button" className={`mic-btn ${on ? 'is-on' : ''}`} onClick={start} disabled={disabled && !on} aria-pressed={on} aria-label={on ? 'Stop listening' : 'Talk instead of typing'} title={on ? 'Stop listening' : 'Talk'}>
        <Icon id="mic" size={24} />
      </button>
      {note && (
        <p className="mic-note" role="status">
          {note}
        </p>
      )}
    </>
  );
}

/**
 * Reads an AI answer aloud in the site's voice, made by this site's server (api/voice.js; no outside speech service). Reads it by itself
 * when it appears if `auto` is on (the site's "Read aloud" setting) and sound is on.
 */
export function HearIt({ text, auto }: { text: string; auto?: boolean }) {
  const { speaking, text: current } = useNarration();
  const mine = speaking && current === text;
  useEffect(() => {
    if (auto && narrator.canSayLive() && !narrator.isMuted()) narrator.sayLive(text);
    return () => {
      if (narrator.get().text === text) narrator.stop();
    };
  }, [text, auto]);
  if (!narrator.canSayLive()) return null;
  return (
    <button
      type="button"
      className="listen-btn hear-it"
      onClick={() => {
        if (mine) return narrator.stop();
        if (narrator.isMuted()) setSound(true);
        narrator.sayLive(text);
      }}
    >
      <Icon id={mine ? 'stop' : 'speak'} size={20} /> {mine ? 'Stop' : 'Hear it'}
    </button>
  );
}
