/**
 * Spelling repair for food requests ("choclate snak" → "chocolate snack", "brekfast" → "breakfast").
 *
 * Deliberately narrow: a word is only changed when it is not a word Nourish already knows (request
 * vocabulary, training phrases, common English) and exactly one food or request word is a single edit away
 * (two for long words). Short words, numbers and pasted ingredient lists are never touched, so it can't turn
 * "make" into "cake". Every change is reported, so the answer can show what was read.
 */
import { lexiconWords } from './slots';
import { TRAINING } from './trainingData';

/** Request words that aren't in the recipe lexicons but matter for understanding. */
const REQUEST_WORDS =
  'recipe recipes healthy healthier vegetarian vegan gluten dairy protein fiber fibre cholesterol saturated calories calorie something anything allergic allergy allergies without ingredients ingredient dessert dinner lunch breakfast snack snacks quick easy cheap hungry craving sandwich lighter filling cookies brownies pancakes chocolate cheesy crunchy spicy savory sweet salty creamy healthy substitute substitution instead replace' +
  ' suggest recommend idea ideas tonight tomorrow morning weekend leftovers pantry fridge microwave stovetop blender toaster minutes servings people';

/** Common English words that must never be "corrected" into food words. */
const COMMON =
  // Health and body words first: a symptom must never be rewritten into a food ("pain" → "plain").
  'pain pains ache aches sick sore chest stomach tummy belly head heart blood sugar sugars bloated nausea nauseous dizzy faint vomit vomiting throw diarrhea cramps cramp rash itchy swelling swollen breathe breathing allergy reaction doctor nurse medicine meds pill pills diagnose diagnosis disease diabetes pregnant period weight body skinny thin purge binge starve starving fasting' +
  ' line lines super supper lime limes plain plane bake baked baking cake cakes rice nice mice dice spice slice lice wine dine fine mine pine ' +
  'kinda sorta gonna wanna gotta lol idk tbh rn btw pls plz thx hmm ugh yum ' +
  'about above after again against almost alone along already also always among another answer anyone anything anyway around asked asking away back bacon based because become been before being believe below best better between both bring brought build busy came cannot care careful carry cause certain change cheap check child children choose city class clean clear close come coming could couple course cover crazy dark days dear decide different doing done dont down during each early easier easy either else enough even ever every everyone exactly except family fancy feel feeling felt find fine first five four free friend friends from full game gave give given giving goes going gone good got great group guess half hand happy hard have having head hear heard heart help here high hold home hope hour hours house however huge idea ideas important into just keep kind kinds knew know later least leave left less lets life like likes little live long look looking lose lost lots love made main make makes making many maybe mean means might mind mine minute minutes miss mode moms month more most mostly move much must myself name near need needs never next nice night none nope normal nothing okay once only open other others ought over part party pick place plan plans plate play please plus point poem poems pretty probably quite rather ready real really reason right said same save says school second seem seen self send sense several shall short should show side simple since size small some someone something sometimes song soon sorry sort sound start stay still stop story stuff such sure take taken talk tell than thank thanks that their them then there these they thing things think this those though three through time tired today together told took total tried trip true trying turn under until upon used useful using usual very want wanted wants watch water week weeks well went were what whatever when where which while white whole whose will wish with within without word words work world worry would write wrong yeah year years your yours yummy ' +
  'able across actually add added adding afraid ago agree ahead allow alright anymore apart area arms aside avoid awake aware bad bag bank bear beat beauty bed begin behind bit bite bitter black blue board book bored boring born borrow bottom bought box boy brain break bright broke brother brown buy call calm card case catch caught center chance cheap chill choice chosen clever cloud coach coat code cold color comes cool copy corner cost count country crowd cry cup cut dad damn dance date daughter dead deal death deep diet doctor dog door double dream dress drink drive drop dry dull dumb ear earth east edge else empty end energy enjoy entire evening event exam exercise extra face fact fail fair fall false famous far farm fast father fear field fight figure fill final finish fire fit flat floor fly focus follow food foot force forget form forward friday front fruit fun funny future garden girl glad glass goal gold gone gym hair hall hang hard hate heavy hello hey hide hit honest hot huge hurt ill image inside instead job join joke jump kid kill kitchen knee lady land large last late laugh lazy lead learn level lie light line list listen load local lock lonely loud low luck lucky lunch mad mark market math matter meet member message middle milk mom monday money mood mother mouth movie music nap neck news noise north note number odd offer office old order outside page paper parent pass past pay peace people perfect person phone picture piece plain plant player pocket police poor post power press price print problem promise proud pull push question quick quiet race rain raise reach read red relax rest return rich ride ring rise road rock room round rule run sad safe sale salt saturday scared score sea season seat sell serve set share sharp shop shot shower shut sign silly sing single sister sit skill skin sleep slow smart smell smile snow soft son soul space speak special spend sport spring staff stage stand star state step stick stone store storm street strong student study style sunday sweet swim table taste team teeth test text thick tiny tip toe top touch tough town train tree try tuesday type ugly upset view visit voice wait wake walk wall war warm wash waste wear weather wednesday weird west wet wide wife wild win wind window winter woman wonder wood worse worst yard yellow young yummy';

let known: Set<string> | null = null;
let candidates: string[] | null = null;

function vocab() {
  if (!known || !candidates) {
    const lex = [...lexiconWords(), ...REQUEST_WORDS.split(' ')];
    candidates = [...new Set(lex.filter((w) => w.length >= 5))];
    known = new Set([...lex, ...COMMON.split(' '), ...TRAINING.flatMap(([, t]) => t.toLowerCase().split(/[^a-z]+/))]);
  }
  return { known, candidates };
}

/** Optimal string alignment distance (insert, delete, substitute, swap neighbours), stopping above `max`. */
export function editDistance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)]);
  for (let j = 0; j <= b.length; j++) d[0]![j] = j;
  for (let i = 1; i <= a.length; i++) {
    let rowMin = Infinity;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(d[i - 1]![j]! + 1, d[i]![j - 1]! + 1, d[i - 1]![j - 1]! + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, d[i - 2]![j - 2]! + 1);
      d[i]![j] = v;
      rowMin = Math.min(rowMin, v);
    }
    if (rowMin > max) return max + 1;
  }
  return d[a.length]![b.length]!;
}

export interface SpellResult {
  text: string;
  /** Each change made, as [what was typed, what it was read as]. */
  fixes: [string, string][];
}

export function correctSpelling(message: string): SpellResult {
  // Pasted ingredient lists and long messages are left exactly as written.
  if (message.includes('\n') || message.length > 200) return { text: message, fixes: [] };
  const { known, candidates } = vocab();
  const fixes: [string, string][] = [];
  const text = message.replace(/[A-Za-z]+/g, (word) => {
    const w = word.toLowerCase();
    if (w.length < 4 || known.has(w) || known.has(w.replace(/s$/, ''))) return word;
    const max = w.length >= 8 ? 2 : 1;
    let nearest: string[] = [];
    let bestD = max + 1;
    for (const c of candidates) {
      if (c[0] !== w[0] && max === 1) continue; // short words: the first letter is almost always typed right
      const dist = editDistance(w, c, max);
      if (dist < bestD) [nearest, bestD] = [[c], dist];
      else if (dist === bestD) nearest.push(c);
    }
    // A tie is settled only when one candidate just finishes the word ("chocolat" → "chocolate", not "chocolaty").
    if (nearest.length > 1) nearest = nearest.filter((c) => c.startsWith(w));
    // Completions of the same stem ("chocolate", "chocolaty") mean the same thing: take the plainest.
    if (nearest.length > 1) nearest = [nearest.sort((a, b) => a.length - b.length || a.localeCompare(b))[0]!];
    const best = nearest.length === 1 ? nearest[0]! : null;
    if (!best || bestD > max) return word;
    fixes.push([word, best]);
    return best;
  });
  return { text, fixes };
}
