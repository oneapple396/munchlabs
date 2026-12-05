/**
 * Talking to the AI helpers: the browser's own speech recognition turns a child's voice into words, which then go
 * into the question box like typed words. No sound is recorded or sent by this site.
 *
 * Where the browser can recognise speech on the device itself (Chrome's on-device speech, `processLocally`), that
 * is used, so the sound never leaves the device. Otherwise the browser's built-in speech service is used, and the
 * page says so: some browsers send the sound to their own service (such as Google's or Apple's) to turn it into words.
 */

// The Web Speech API isn't in TypeScript's DOM types everywhere, so it is described here.
interface Recognition {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  processLocally?: boolean;
  onresult: ((e: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}
interface RecognitionCtor {
  new (): Recognition;
  available?: (o: { langs: string[]; processLocally: boolean }) => Promise<string>;
  install?: (o: { langs: string[]; processLocally: boolean }) => Promise<boolean>;
}

const ctor = (): RecognitionCtor | null => {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
};

/** Whether this browser can listen at all. */
export const canListen = () => ctor() !== null;

const LANG = 'en-US';

/** Whether speech can be recognised on this device, without sending sound anywhere (installing the model if needed). */
async function onDevice(C: RecognitionCtor): Promise<boolean> {
  if (!C.available) return false;
  try {
    const state = await C.available({ langs: [LANG], processLocally: true });
    if (state === 'available') return true;
    if ((state === 'downloadable' || state === 'downloading') && C.install) return await C.install({ langs: [LANG], processLocally: true });
  } catch {
    /* not supported: the browser's service is used */
  }
  return false;
}

/** Whether on-device speech is ready; checked (and installed) ahead of time, never while a tap waits. */
let localReady: boolean | null = null;
let warming: Promise<void> | null = null;
/** Gets on-device speech ready in the background, so a tap can start listening at once. */
export function prepareListening() {
  const C = ctor();
  if (!C || warming) return;
  warming = onDevice(C).then((ok) => void (localReady = ok));
}

export interface Listening {
  stop: () => void;
}

/**
 * Listens for one question. `onWords` gets the words so far (for showing them as the child speaks); `onDone` gets
 * the final words (or '' if nothing was heard). `local` says whether the sound stayed on the device.
 */
export async function listen(handlers: { onStart: (local: boolean) => void; onWords: (text: string) => void; onDone: (text: string) => void; onError: (message: string) => void }): Promise<Listening | null> {
  const C = ctor();
  if (!C) {
    handlers.onError('Talking isn’t available in this browser. You can type instead.');
    return null;
  }
  // Listening must start inside the tap itself: browsers refuse the microphone ("not-allowed") when anything is
  // awaited first. So the on-device check is only read here; if it isn't ready yet, the browser's service is used.
  prepareListening();
  const local = localReady === true;
  const r = new C();
  r.lang = LANG;
  r.interimResults = true;
  r.maxAlternatives = 1;
  r.continuous = false;
  if (local) r.processLocally = true;
  let heard = '';
  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    handlers.onDone(heard.trim());
  };
  r.onresult = (e) => {
    let text = '';
    for (let i = 0; i < e.results.length; i++) text += e.results[i]![0]!.transcript;
    heard = text.slice(0, 200);
    handlers.onWords(heard);
  };
  r.onerror = (e) => {
    finished = true;
    handlers.onError(
      e.error === 'not-allowed'
        ? 'The microphone is blocked for this site. A grown-up can tap the lock next to the web address and allow the microphone, or you can type instead.'
        : e.error === 'service-not-allowed' || e.error === 'network' || e.error === 'language-not-supported'
          ? 'This browser can’t turn talking into words. Try Chrome, Edge or Safari, or type instead.'
        : e.error === 'no-speech'
          ? 'I didn’t hear anything. Tap the microphone and try again.'
          : 'I couldn’t hear that. Please try again, or type instead.',
    );
  };
  r.onend = finish;
  try {
    r.start();
  } catch {
    handlers.onError('I couldn’t start listening. Please try again, or type instead.');
    return null;
  }
  handlers.onStart(local);
  return { stop: () => r.stop() };
}
