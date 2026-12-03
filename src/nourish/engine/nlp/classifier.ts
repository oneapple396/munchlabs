import type { NourishIntent } from '../../ai/types';
import { INGREDIENTS } from '../data/ingredients';
import { stem, tokenize } from './text';
import { TRAINING } from './trainingData';

/**
 * Concept features: words are also mapped to concepts the engine knows (any ingredient → #ing,
 * any flavor word → #flav …). This lets the model generalise from few examples: learning
 * "I have #ing and #ing" covers every ingredient. Measured effect: +7 points cross-validated accuracy.
 */
const toSet = (ws: string[]) => new Set(ws.map(stem));
const CONCEPTS: [string, Set<string>][] = [
  ['#dish', toSet(['cookie', 'brownie', 'pancake', 'bread', 'mac', 'spaghetti', 'pasta', 'bolognese', 'lasagna', 'chili', 'soup', 'recipe', 'smoothie', 'oatmeal', 'muffin', 'cake'])],
  ['#nutr', toSet(['calorie', 'protein', 'fiber', 'fibre', 'fat', 'saturated', 'sugar', 'sodium', 'carb', 'carbohydrate', 'cholesterol', 'ldl', 'nutrition', 'healthy', 'vitamin'])],
  ['#flav', toSet(['chocolate', 'chocolatey', 'chocolaty', 'cocoa', 'fudge', 'sweet', 'sweeter', 'salty', 'savory', 'savoury', 'fruity', 'spicy', 'cheesy', 'nutty', 'fresh', 'treat', 'dessert', 'sugary'])],
  ['#tex', toSet(['crunchy', 'crunchier', 'crispy', 'creamy', 'creamier', 'chewy', 'soft', 'warm', 'cold', 'frozen', 'gooey', 'smooth', 'comforting', 'cozy'])],
  ['#meal', toSet(['breakfast', 'lunch', 'dinner', 'supper', 'brunch', 'snack', 'tonight', 'meal'])],
  ['#ing', new Set(INGREDIENTS.flatMap((i) => [i.name, ...i.aliases]).flatMap((p) => p.toLowerCase().split(/[\s-]+/)).filter((w) => w.length > 2).map(stem))],
];
const conceptOf = (w: string) => (/^\d+$/.test(w) ? '#num' : CONCEPTS.find(([, set]) => set.has(w))?.[0] ?? null);

/**
 * Multinomial Naive Bayes intent classifier with unigram + bigram features and Laplace smoothing.
 * Small, transparent and fast: it trains from TRAINING in a few milliseconds when first used.
 */
export interface Prediction {
  intent: NourishIntent;
  confidence: number; // posterior probability of the top class, 0–1
  ranked: { intent: NourishIntent; p: number }[];
}

export function features(text: string): string[] {
  // Keep a few stopwords that carry intent ("instead", "what", "make", "it").
  const toks = tokenize(text, true).filter((t) => !['a', 'an', 'the', 'and', 'of', 'to', 'is', 'my', 'me', 'please', 'so', 'some'].includes(t));
  const concepts = toks.map(conceptOf);
  const mixed = toks.map((t, i) => concepts[i] ?? t);
  const bigrams = mixed.slice(1).map((t, i) => `${mixed[i]}_${t}`);
  return [...toks, ...(concepts.filter(Boolean) as string[]), ...bigrams];
}

export class NaiveBayes {
  private classCounts = new Map<NourishIntent, number>();
  private wordCounts = new Map<NourishIntent, Map<string, number>>();
  private totalWords = new Map<NourishIntent, number>();
  private vocab = new Set<string>();
  private docs = 0;

  constructor(private readonly alpha = 0.5) {}

  train(data: [NourishIntent, string][]): this {
    for (const [label, text] of data) {
      this.docs++;
      this.classCounts.set(label, (this.classCounts.get(label) ?? 0) + 1);
      const wc = this.wordCounts.get(label) ?? new Map<string, number>();
      for (const f of features(text)) {
        wc.set(f, (wc.get(f) ?? 0) + 1);
        this.vocab.add(f);
        this.totalWords.set(label, (this.totalWords.get(label) ?? 0) + 1);
      }
      this.wordCounts.set(label, wc);
    }
    return this;
  }

  predict(text: string): Prediction {
    const feats = features(text).filter((f) => this.vocab.has(f));
    const V = this.vocab.size;
    const logs: { intent: NourishIntent; lp: number }[] = [];
    for (const [label, count] of this.classCounts) {
      let lp = Math.log(count / this.docs);
      const wc = this.wordCounts.get(label)!;
      const total = this.totalWords.get(label) ?? 0;
      for (const f of feats) lp += Math.log(((wc.get(f) ?? 0) + this.alpha) / (total + this.alpha * V));
      logs.push({ intent: label, lp });
    }
    const max = Math.max(...logs.map((l) => l.lp));
    const exps = logs.map((l) => ({ intent: l.intent, e: Math.exp(l.lp - max) }));
    const sum = exps.reduce((s, x) => s + x.e, 0);
    const ranked = exps.map((x) => ({ intent: x.intent, p: x.e / sum })).sort((a, b) => b.p - a.p);
    // With no known words at all, the result is just the prior: report low confidence.
    const confidence = feats.length === 0 ? 0 : ranked[0]!.p;
    return { intent: ranked[0]!.intent, confidence, ranked };
  }
}

let model: NaiveBayes | null = null;
export function intentModel(): NaiveBayes {
  if (!model) model = new NaiveBayes().train(TRAINING);
  return model;
}
