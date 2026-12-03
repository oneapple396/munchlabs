/** Text normalisation shared by the classifier and slot extraction. */

const NUMBER_WORDS: Record<string, number> = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, fifteen: 15, twenty: 20, 'twenty-five': 25, thirty: 30, forty: 40, 'forty-five': 45, fifty: 50, sixty: 60,
};

/** Lower-cases, unifies quotes/dashes, and turns number words into digits ("five minutes" → "5 minutes"). */
export function normalize(text: string): string {
  let t = text
    .toLowerCase()
    .normalize('NFKC')
    .replace(/[’‘`´]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—]/g, '-')
    .replace(/\bhalf an hour\b/g, '30 minutes')
    .replace(/\ban hour\b/g, '60 minutes')
    .replace(/\bdon't\b/g, 'dont')
    .replace(/\bdo not\b/g, 'dont')
    .replace(/\bcan't\b|\bcannot\b/g, 'cant')
    .replace(/\bi'm\b/g, 'im')
    .replace(/\bi've\b/g, 'ive')
    .replace(/\bwhat's\b/g, 'what is')
    // Texting shorthand: "w/o eggs", "w/ cheese", "n" for "and".
    .replace(/\bw\/o\b/g, ' without ')
    .replace(/\bw\/(?=\s|[a-z])/g, ' with ')
    .replace(/\s+/g, ' ')
    .trim();
  t = t.replace(/\b(twenty-five|forty-five|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty|forty|fifty|sixty)\b(?=\s*(-\s*)?(min|minute|mins|minutes|ingredient|ingredients|days?|servings?|people))/g, (w) => String(NUMBER_WORDS[w]));
  return t;
}

const STOPWORDS = new Set(
  'a an the and or but if to of in on at by is are was be been am it its this that these those i me my we our you your he she they them their please just really very so some any can could would should will do does did im ive dont also into about from up out as than then there here'.split(' '),
);

/** Very small stemmer: plural and common suffix folding (enough for food vocabulary). */
export function stem(w: string): string {
  if (w.length <= 3) return w;
  if (w.endsWith('ies') && w.length > 4) return w.slice(0, -3) + 'y';
  if (w.endsWith('ves') && w.length > 4) return w.slice(0, -3) + 'f';
  if (w.endsWith('oes')) return w.slice(0, -2);
  if (w.endsWith('es') && /(ch|sh|x|ss)es$/.test(w)) return w.slice(0, -2);
  if (w.endsWith('s') && !w.endsWith('ss') && !w.endsWith('us')) return w.slice(0, -1);
  return w;
}

export function tokenize(text: string, keepStopwords = false): string[] {
  return normalize(text)
    .replace(/[^a-z0-9%'\s-]/g, ' ')
    .split(/\s+/)
    .map((w) => w.replace(/^['-]+|['-]+$/g, ''))
    .filter((w) => w && (keepStopwords || !STOPWORDS.has(w)))
    .map(stem);
}

export function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Whole-phrase match on normalised text (word boundaries, optional plural "s"). */
export function hasPhrase(normText: string, phrase: string): boolean {
  return new RegExp(`(^|[^a-z])${escapeRegExp(phrase)}(e?s)?(?=$|[^a-z])`).test(normText);
}
