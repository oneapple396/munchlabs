/**
 * Small talk: greetings, introductions ("Hi, I'm Sam"), "who are you?", "how are you?", thanks,
 * goodbyes, compliments, complaints, privacy questions and a light food joke.
 *
 * These are short, predictable phrasings, so they are handled by precise rules (like the safety
 * screen) rather than the intent classifier. Replies are honest about what Nourish is: a food
 * assistant that runs on this device, not a person and not a general chatbot. A name someone
 * introduces is used for this conversation only; the engine never saves it.
 */
import { findIngredients } from './nlp/slots';

export type SocialKind =
  | 'greeting'
  | 'intro'
  | 'identity'
  | 'human-check'
  | 'other-ai'
  | 'creator'
  | 'capabilities'
  | 'how-are-you'
  | 'thanks'
  | 'goodbye'
  | 'compliment'
  | 'complaint'
  | 'ack'
  | 'privacy'
  | 'joke'
  | 'feelings'
  | 'age';

export interface Social {
  kinds: SocialKind[];
  /** Name from "I'm Sam" / "my name is Sam" (display-cased), if any. */
  name: string | null;
  /** The message with the small-talk phrases removed, to check for a food request alongside them. */
  rest: string;
}

/** Light normalisation that keeps apostrophes recognisable ("I’m" → "i'm"). */
const lower = (s: string) => s.toLowerCase().replace(/[’‘`´]/g, "'").replace(/\s+/g, ' ').trim();

const PATTERNS: [SocialKind, RegExp][] = [
  ['greeting', /^(?:hi+|hey+|hello+|hiya|howdy|yo|sup|greetings|heya|good (?:morning|afternoon|evening|day)|(?:hi|hey|hello) there|what'?s up|whats up|wassup)\b[!,. ]*/],
  ['how-are-you', /\bhow (?:are|r) (?:you|u)(?: doing| today)?\b|\bhow'?s it going\b|\bhow (?:have|are) you been\b|\bhow do you do\b|\bhow'?s your day\b/],
  ['identity', /\bwho (?:are|r) (?:you|u)\b|\bwhat (?:are|r) (?:you|u)\??$|\bwhat(?:'s| is) your name\b|\bwho is this\b|\bwho am i (?:talking|speaking|chatting) (?:to|with)\b|\bintroduce yourself\b|\btell me (?:about|more about) (?:yourself|you)\b|\bwhat should i call you\b/],
  ['other-ai', /\b(?:chat ?gpt|gpt|siri|alexa|gemini|copilot|claude)\b/],
  ['human-check', /\bare (?:you|u) (?:a |an )?(?:robot|bot|ai|human|real|person|real person|computer|machine|alive|sentient|chatbot)\b|\bis this (?:a |an )?(?:bot|robot|ai|real person|human|chatbot)\b/],
  ['creator', /\bwho (?:made|created|built|designed|programmed|developed|owns) (?:you|this|nourish|this app)\b/],
  ['capabilities', /\bwhat (?:can|do) (?:you|u) do\b|\bhow (?:does|do) (?:this|you|it|nourish) work\b|\bwhat are you (?:for|good at|able to do)\b|\bhow (?:can|do|should) i use (?:this|you|nourish|the app)\b|^help\b|^(?:can you )?help me\??$|\bwhat (?:should|can) i ask\b|\bwhat do you know\??$/],
  ['thanks', /^(?:thanks|thank you|thank u|thx|ty|tysm|cheers|much appreciated|appreciate it)\b|\b(?:thanks|thank you|thank u)(?: so much| a lot)?[!. ]*$|\bthat (?:helps|helped)\b/],
  ['goodbye', /^(?:bye+|goodbye|good bye|see (?:ya|you)|later|good ?night|cya|ttyl|gotta go|i have to go|that'?s all|im done|i'?m done|catch you later)\b/],
  ['compliment', /\b(?:you'?re|you are|this is|that'?s|that was|it'?s) (?:so |really |very )?(?:great|awesome|amazing|helpful|cool|nice|the best|perfect|smart|good|brilliant|fantastic|useful)\b|^(?:love it|love this|i love (?:it|this|you)|awesome|amazing|perfect|nice|cool|great|good job|well done)\b[!. ]*$/],
  ['complaint', /\b(?:that'?s|this is|you'?re|you are|it'?s) (?:so |really )?(?:wrong|bad|useless|dumb|stupid|not helpful|unhelpful|terrible|annoying|confusing)\b|\bnot what i (?:asked|wanted|meant)\b|\byou (?:don'?t|didn'?t|dont|didnt) (?:understand|get it|listen)\b|\bthat (?:doesn'?t|didn'?t|doesnt|didnt) (?:help|make sense|work)\b/],
  ['privacy', /\bwhat do you know about me\b|\bdo you (?:store|save|keep|collect|sell|share|remember) (?:my |our )?(?:data|info|information|conversations?|messages?|chats?|questions?|answers?)\b|\bis (?:my|this) (?:data|info|information|chat) (?:private|safe|secure)\b|\bprivacy\b|\bare you (?:listening|tracking|recording)\b|\bwhere (?:does|is) my (?:data|info)\b/],
  ['joke', /\b(?:tell me|know any|got any|say) (?:a |another |some )?(?:food )?jokes?\b|\bmake me laugh\b|\bsay something funny\b/],
  ['feelings', /\bdo (?:you|u) (?:have feelings|feel|eat|like food|get hungry|sleep|dream|have a favou?rite)\b|\bwhat(?:'s| is) your favou?rite (?:food|recipe|snack|dish|meal|dessert)\b|\bcan you (?:taste|eat)\b|\bare you hungry\b/],
  ['age', /\bhow old are (?:you|u)\b|\bwhen were you (?:made|born|created)\b/],
  ['ack', /^(?:ok|okay|k|kk|cool|sure|alright|all right|got it|sounds good|yes|yeah|yep|yup|no|nope|nah|hmm+|oh|i see|nice one|fair enough)[.!? ]*$/],
];

/** Words that follow "I'm" without being a name ("I'm hungry", "I'm vegan", "I'm allergic"). */
const NOT_NAMES = new Set(
  (
    'hungry starving starved craving thirsty full stuffed vegan vegetarian pescatarian allergic lactose gluten celiac coeliac diabetic keto paleo pregnant ' +
    'trying looking wondering thinking planning cooking making eating going hoping wanting gonna about bored tired sleepy sad happy good fine ok okay great alright ' +
    'so very really just not a an the in on at out back here new done sick sorry sure ready home from with also still feeling kind interested curious glad excited ' +
    'confused lost stuck worried concerned on dieting low high busy free broke cold hot late early fasting doing well better worse fat skinny overweight sorta kinda ' +
    'only allergic intolerant sensitive in into watching avoiding cutting eating out training lifting running studying working'
  ).split(' '),
);

const cap = (w: string) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();

/** Nationalities, cuisines and faiths describe how someone eats ("I'm Mexican", "I'm Jewish"), not a name. */
const NOT_NAMES_IDENTITY = new Set(
  'mexican italian indian asian chinese japanese thai greek american british english canadian french korean vietnamese spanish german jewish muslim hindu christian buddhist sikh kosher halal'.split(' '),
);

function findName(raw: string, greeted: boolean): string | null {
  const text = raw.replace(/[’‘`´]/g, "'").trim();
  const ok = (w: string) => {
    const lw = w.toLowerCase();
    return !NOT_NAMES.has(lw) && !NOT_NAMES_IDENTITY.has(lw) && !/^\d/.test(w) && findIngredients(lw).length === 0;
  };
  // Explicit: "my name is Sam", "call me Sam".
  const explicit = text.match(/\b(?:my name(?:'s| is)|call me|you can call me)\s+([A-Za-z][A-Za-z'-]{0,29})\b/i);
  if (explicit && ok(explicit[1]!)) return cap(explicit[1]!);
  // "I'm Sam": only as a short introduction — capitalised, right after a greeting, or the whole message is just "im sam".
  const loose = text.match(/\b(?:i'?m|i am)\s+([A-Za-z][A-Za-z'-]{0,29})\b/i);
  if (!loose || !ok(loose[1]!)) return null;
  const words = text.split(/\s+/).length;
  const afterGreeting = greeted || /^(?:hi+|hey+|hello+|hiya|howdy|yo)\b/i.test(text);
  if (afterGreeting || (/^[A-Z]/.test(loose[1]!) && words <= 8) || words <= 3) return cap(loose[1]!);
  return null;
}

/** Detects small talk in a message. Returns null when there is none. */
export function detectSocial(raw: string): Social | null {
  const t = lower(raw);
  const kinds: SocialKind[] = [];
  let rest = t;
  for (const [kind, re] of PATTERNS) {
    if (re.test(rest) || re.test(t)) {
      kinds.push(kind);
      rest = rest.replace(re, ' ');
    }
  }
  const name = findName(raw, kinds.includes('greeting'));
  if (name) {
    kinds.push('intro');
    rest = rest.replace(new RegExp(`\\b(?:my name(?:'s| is)|call me|you can call me|i'?m|i am)\\s+${name}\\b`, 'i'), ' ');
  }
  // "ack" only stands alone; inside a longer message the other words matter.
  rest = rest.replace(/[!?.,;:\-—]+/g, ' ').replace(/\b(?:and|so|also|but|well|um|uh|please|nourish)\b/g, ' ').replace(/\s+/g, ' ').trim();
  return kinds.length ? { kinds: [...new Set(kinds)], name, rest } : null;
}

// ---------- Replies ----------

export interface SocialReply {
  text: string;
  paragraphs?: string[];
  followUps: string[];
}

const DEFAULT_FOLLOW_UPS = ['Something sweet', 'What should I eat for dinner?', 'I have eggs, spinach and bread'];

/** Light, kid-friendly food jokes (traditional, not original). Rotated so repeats are rare. */
const JOKES = [
  ['Why did the tomato blush?', 'Because it saw the salad dressing.'],
  ['What do you call cheese that isn’t yours?', 'Nacho cheese.'],
  ['Why did the banana go to the doctor?', 'It wasn’t peeling well.'],
  ['What did the lettuce say to the celery?', 'Quit stalking me.'],
  ['Why don’t eggs tell jokes?', 'They’d crack each other up.'],
  ['What kind of nut has no shell?', 'A doughnut.'],
];

function timeGreeting(hour: number): string {
  return hour >= 4 && hour < 12 ? 'Good morning' : hour >= 12 && hour < 17 ? 'Good afternoon' : hour >= 17 && hour < 22 ? 'Good evening' : 'Hi';
}

/**
 * The opening for a message that mixes small talk with a food request ("Hi, I'm Sam — something
 * sweet?"). Empty when nothing needs acknowledging.
 */
export function socialPrefix(s: Social, name: string | null): string {
  const n = name ? `, ${name}` : '';
  if (s.kinds.includes('intro') && s.name) return `Nice to meet you, ${s.name}!`;
  if (s.kinds.includes('thanks')) return `You’re welcome${n}!`;
  if (s.kinds.includes('greeting')) return `Hi${n}!`;
  return '';
}

export function socialReply(
  s: Social,
  ctx: { hour: number; name: string | null; turn: number; hasRecipe: boolean; activeTitle: string | null },
): SocialReply {
  const name = s.name ?? ctx.name;
  const n = name ? `, ${name}` : '';
  const k = new Set(s.kinds);
  const more = ctx.hasRecipe ? ['Another option', 'Make it quicker', 'Something different'] : DEFAULT_FOLLOW_UPS;

  // Most specific first; a greeting or name is folded into the opening line.
  const opener = k.has('intro') && s.name ? `Nice to meet you, ${s.name}!` : k.has('greeting') ? `${timeGreeting(ctx.hour)}${n}!` : '';
  const withOpener = (text: string) => (opener ? `${opener} ${text}` : text);

  if (k.has('privacy')) {
    return {
      text: withOpener('Everything stays on this device.'),
      paragraphs: [
        'Your questions are answered right here in your browser — they aren’t sent to a server, and Nourish doesn’t keep a history of this chat after you leave the page.',
        'Things you choose to save (preferences, saved recipes and meal plans) live in this browser’s storage only. You can delete them any time in Preferences → Your data.',
      ],
      followUps: ['What can you do?', ...more.slice(0, 2)],
    };
  }
  if (k.has('other-ai')) {
    return {
      text: withOpener('I’m Nourish — a different kind of AI from a general chatbot.'),
      paragraphs: [
        'Assistants like ChatGPT can talk about almost anything. I only do food — but I run on your device for free, answer in milliseconds, respect your allergies and diet, use real USDA nutrition numbers, and never make up a recipe or a number.',
        'So for “what should I eat?” I aim to be quicker and more trustworthy; for anything else, a general assistant is the better tool.',
      ],
      followUps: ['What can you do?', ...DEFAULT_FOLLOW_UPS.slice(0, 2)],
    };
  }
  if (k.has('human-check')) {
    return {
      text: withOpener('I’m not a person — I’m Nourish, an AI food assistant.'),
      paragraphs: [
        'I’m also not a general chatbot like ChatGPT. I’m a small, specialized AI that runs on your device: a trained model works out what you’re asking, and hand-written recipes, tested ingredient swaps and USDA nutrition data produce the answer. That keeps me fast, free and honest about food — but I can only help with food, cooking and nutrition.',
      ],
      followUps: ['What can you do?', ...DEFAULT_FOLLOW_UPS.slice(0, 2)],
    };
  }
  if (k.has('creator')) {
    return {
      text: withOpener('Nourish was built as a student project for the Presidential AI Challenge.'),
      paragraphs: ['It runs entirely in your browser with no accounts and no paid services, using public USDA nutrition data and original recipes.'],
      followUps: ['What can you do?', ...DEFAULT_FOLLOW_UPS.slice(0, 2)],
    };
  }
  if (k.has('identity') || k.has('capabilities')) {
    return {
      text: withOpener(k.has('identity') ? 'I’m Nourish, your food assistant.' : 'Here’s what I can help with:'),
      paragraphs: [
        'Ask in your own words and I’ll find something practical — for example:',
        '• a craving: “something chocolatey but not too heavy”\n• what’s in your kitchen: “I have eggs, spinach and bread”\n• a healthier favorite: “make my brownies better for my cholesterol”\n• a swap: “what can I use instead of butter?”\n• a quick question: “is olive oil better than butter?”',
        'I’ll respect your allergies and diet, show nutrition from USDA data, and you can save recipes or add them to a meal plan. I’m a specialized food AI, not a general chatbot, so I stick to food.',
      ],
      followUps: ['Something chocolatey', 'I have eggs, spinach and bread', 'Make my brownies healthier'],
    };
  }
  if (k.has('feelings')) {
    return {
      text: withOpener('I can’t taste or eat anything, so I don’t have a favorite — but I’d love to help you find yours.'),
      paragraphs: ['Tell me a flavor, a texture or what’s in your fridge and I’ll suggest something.'],
      followUps: ['Something sweet', 'Something savory and crunchy', 'What should I eat for dinner?'],
    };
  }
  if (k.has('age')) {
    return { text: withOpener('I’m brand new — Nourish was built in 2026.'), paragraphs: ['Still learning, but I know my way around a recipe. What are you in the mood for?'], followUps: DEFAULT_FOLLOW_UPS };
  }
  if (k.has('joke')) {
    const [q, a] = JOKES[(ctx.turn + s.rest.length) % JOKES.length] as [string, string];
    return { text: `${opener ? `${opener} ` : ''}${q}`, paragraphs: [a, 'Want a food idea that’s actually good?'], followUps: ['Tell me another joke', ...DEFAULT_FOLLOW_UPS.slice(0, 2)] };
  }
  if (k.has('complaint')) {
    return {
      text: `Sorry about that${n}.`,
      paragraphs: [
        'I’m a specialized food assistant, so I can miss things. It helps to add one detail — a flavor, an ingredient you have, a meal, or how much time you have — or try one of these:',
      ],
      followUps: ctx.hasRecipe ? ['Another option', 'Something completely different', 'What can you do?'] : ['What can you do?', ...DEFAULT_FOLLOW_UPS.slice(0, 2)],
    };
  }
  if (k.has('goodbye')) {
    return { text: `Bye${n}! Enjoy your food — come back whenever you’re hungry.`, followUps: [] };
  }
  if (k.has('thanks')) {
    return { text: `You’re welcome${n}! Anything else you’d like to cook or try?`, followUps: more };
  }
  if (k.has('compliment')) {
    return { text: `Thank you${n} — glad it’s helping!`, paragraphs: ['Want another idea?'], followUps: more };
  }
  if (k.has('how-are-you')) {
    return {
      text: withOpener('I’m doing well, thanks for asking!'),
      paragraphs: ['I don’t get hungry myself, but I’m always happy to talk food. How about you — in the mood for anything?'],
      followUps: DEFAULT_FOLLOW_UPS,
    };
  }
  if (k.has('intro') && s.name) {
    return {
      text: `Nice to meet you, ${s.name}! I’m Nourish.`,
      paragraphs: [
        'I’ll use your name for this chat. To have Nourish remember it, add it in Preferences — it stays on this device.',
        'What are you in the mood for? A craving, what’s in your kitchen, or a recipe to make more heart-conscious all work.',
      ],
      followUps: DEFAULT_FOLLOW_UPS,
    };
  }
  if (k.has('greeting')) {
    return {
      text: `${timeGreeting(ctx.hour)}${n}! I’m Nourish.`,
      paragraphs: ['Tell me what you’re in the mood for — a craving, what’s in your kitchen, or a recipe to make more heart-conscious.'],
      followUps: DEFAULT_FOLLOW_UPS,
    };
  }
  // ack: "ok", "cool", "nope"
  return ctx.hasRecipe && ctx.activeTitle
    ? { text: 'Anything else?', paragraphs: [`I can find another option, make ${ctx.activeTitle.charAt(0).toLowerCase()}${ctx.activeTitle.slice(1)} quicker, or change it to fit a diet.`], followUps: more }
    : { text: 'Anything I can help you find?', paragraphs: ['Try a craving, a meal, or what’s in your kitchen.'], followUps: DEFAULT_FOLLOW_UPS };
}
