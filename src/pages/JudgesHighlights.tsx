import { BRAND } from '../brand/brand';
import { href } from '../app/router';
import { UNITS, ALL_LESSONS } from '../learn/units';
import { STORIES } from '../learn/story/stories';
import { CHARACTERS, ERAS, QUEST_FOODS, THEMES } from '../quest/options';
import { CHECKUP } from '../checkup/questions';
import { kidRecipes } from '../kitchen/kidKitchen';
import { Button } from '../ui/ui';

/**
 * The top of the judges page: what is in the site, in the order of the header tabs (Adventure lessons, then the
 * Arcade's AI games, then AI recipes), with a link to try each part. Counts come from the content itself, so they
 * stay true as lessons and recipes are added.
 */
export function JudgesHighlights() {
  const stories = Object.values(STORIES);
  const experiments = stories.filter((s) => s.tag === 'Real experiment').length;
  const recipes = kidRecipes();
  const cuisines = new Set(recipes.map((r) => r.cuisine).filter(Boolean)).size;
  const full = BRAND.nameParts.join(' ');
  return (
    <section className="judges-card judges-highlights" aria-labelledby="jh-title">
      <h2 id="jh-title">What’s inside {full}</h2>
      <p className="judges-small">In the order of the tabs at the top: Adventure (lessons), Arcade (AI games), Recipes (AI recipes). Each part has a link to try it.</p>

      <h3 className="judges-hl-part">1 · Adventure: food science lessons</h3>
      <div className="judges-hl-grid">
        <article className="judges-hl is-learn">
          <span className="judges-hl-tag">Lessons · Adventure tab</span>
          <h3>
            {ALL_LESSONS.length} lessons in {UNITS.length} units, with animation and science stories
          </h3>
          <p>
            Each lesson is short and hands-on: interactive questions with pictures, an animated diagram that moves in time with the narration, and a story page. There are {stories.length} animated stories, {experiments} of them retelling a real experiment by a real scientist, to stir children’s interest in food science and research. Every screen is read aloud with recorded narration.
          </p>
          <p className="judges-hl-why">Topics run from energy and digestion to vitamins, snacks, foods of the world, cooking safety and allergies. Health facts cite their sources (CDC, KidsHealth, USDA).</p>
          <Button href={href.adventure} tone="blue" iconAfter="next">
            See the Adventure
          </Button>
        </article>

        <article className="judges-hl is-pip">
          <span className="judges-hl-tag">AI helper · every lesson</span>
          <h3>Pip chatbot: answers kids’ food questions</h3>
          <p>
            In any lesson a child can type or say a food question (“Why are carrots crunchy?”). Pip answers in 1 to 3 short sentences, read aloud, from that lesson’s checked facts. Question ideas help children who don’t know what to ask.
          </p>
          <p className="judges-hl-why">Pip says when it isn’t sure instead of guessing, sends medical or worried questions to a trusted grown-up, and any answer containing words about body size or dieting is thrown away.</p>
          <Button href={href.lesson(ALL_LESSONS[0]!.id)} tone="mint" iconAfter="next">
            Open a lesson
          </Button>
        </article>

        <article className="judges-hl is-engine">
          <span className="judges-hl-tag">AI · built by the team</span>
          <h3>The Misconception Engine</h3>
          <p>
            Our own AI, running in the browser while a child does lessons. It doesn’t just mark answers right or wrong: it works out <i>which mistaken idea</i> a child may hold (like “only animals have protein”), weighs the evidence, and offers practice only when it is confident. In tests on 12,000 simulated learners it was right 98% of the time when it offered help, compared with 61% for a simple “first wrong answer” rule. The live demo is further down this page.
          </p>
        </article>
      </div>

      <h3 className="judges-hl-part">2 · Arcade: AI games</h3>
      <div className="judges-hl-grid">
        <article className="judges-hl is-quest">
          <span className="judges-hl-tag">AI game · Arcade tab</span>
          <h3>Pip’s Food Quest: an AI food story game</h3>
          <p>
            The child builds a story in 5 steps: a place ({THEMES.length} to choose from), a time ({ERAS.length}), characters ({CHARACTERS.length}) and two real foods ({QUEST_FOODS.length} in all). Then they write or say their own story. Pip’s AI writes its own version, mixing a true fact about each food into the adventure. Stories can be saved on the device and read again.
          </p>
          <p className="judges-hl-why">Why it matters: the child writes first and the AI follows, so creativity and food facts are practised together.</p>
          <Button href={href.quest} tone="violet" iconAfter="next">
            Play Food Quest
          </Button>
        </article>

        <article className="judges-hl is-checkup">
          <span className="judges-hl-tag">AI game · Arcade tab</span>
          <h3>Pip’s Food Check-up</h3>
          <p>
            {CHECKUP.length} playful questions: tap the foods you eat from picture grids, drag a pie-chart plate and count your cups of water. Pip’s AI then finds the child’s food superpowers, gives a few kind, specific “level-ups” and picks two recipes to cook with a grown-up. Your plate is shown beside a guide plate.
          </p>
          <p className="judges-hl-why">It never says an answer is wrong and never mentions weight or calories. If the AI can’t be reached, ready-made tips appear instead.</p>
          <Button href={href.checkup} tone="blue" iconAfter="next">
            Try the Check-up
          </Button>
        </article>
      </div>

      <h3 className="judges-hl-part">3 · Recipes: AI makes a recipe</h3>
      <div className="judges-hl-grid">
        <article className="judges-hl is-fridge">
          <span className="judges-hl-tag">AI vision · Recipes tab</span>
          <h3>Snap your fridge, and AI makes a recipe</h3>
          <p>
            A grown-up uploads a photo of the food in the fridge or cupboard. The AI spots the foods, the child taps away any it got wrong, and Little Chef Rosa suggests a kid recipe that uses what is already at home.
          </p>
          <p className="judges-hl-why">The photo is made smaller on the device, sent once and never saved. Food only, no people.</p>
          <Button href={href.kitchen()} tone="blue" iconAfter="next">
            Open Recipes
          </Button>
        </article>

        <article className="judges-hl is-recipes">
          <span className="judges-hl-tag">AI helper · Recipes tab</span>
          <h3>Ask Little Chef Rosa: three simple taps</h3>
          <p>
            No typing needed. The child taps a category (breakfast, lunch or dinner, a snack, a sweet treat, or food from around the world), then a taste or a country, then any food allergy. Rosa’s AI picks a recipe from the {recipes.length} in the app. Children can also type or say any question. A stated allergy always wins.
          </p>
          <p className="judges-hl-why">
            Recipes are built around vegetables, fruit, whole grains, beans, eggs and dairy, from {cuisines} cuisines. Each shows what one serving holds (USDA FoodData Central) and its allergens, and marks knife and stove steps for a grown-up. Rosa, a cheerful kid TV chef, reads every recipe aloud with a joke, step-by-step chat and music matched to the dish’s cuisine.
          </p>
          <Button href={href.kitchen()} tone="coral" iconAfter="next">
            Ask Rosa
          </Button>
        </article>
      </div>

      <h3 className="judges-hl-part">Across the whole site</h3>
      <div className="judges-hl-grid">
        <article className="judges-hl is-voice">
          <span className="judges-hl-tag">Voice · every page</span>
          <h3>The whole site can be read aloud</h3>
          <p>
            Every lesson screen, story, question and answer, every AI reply from Pip, and every recipe step is read aloud. Young children who can’t read yet, or are just learning, can use {full} on their own: they listen, tap pictures, and can talk instead of type with the microphone button.
          </p>
          <p className="judges-hl-why">Everything speaks in one friendly voice, and Little Chef Rosa has her own. Fixed lines are recorded ahead of time; AI answers are voiced by the site’s own server in the same voices. One Mute button quiets everything.</p>
        </article>

        <article className="judges-hl is-music">
          <span className="judges-hl-tag">Music · Recipes</span>
          <h3>Music tailored to each country’s food</h3>
          <p>
            While a child cooks, original background music matches the dish’s home: an Italian waltz for pizza, Mexican trumpets for tacos, Chinese guzheng and erhu for fried rice, Japanese koto for miso soup, Korean gayageum for bibimbap, Indian sitar, Spanish guitar, Greek bouzouki, Russian balalaika and American banjo, plus jazz, piano and calm Zen tunes: 14 in all.
          </p>
          <p className="judges-hl-why">Composed in code and played in the browser, with no audio files. It goes quiet whenever Rosa talks, so the music is a little trip around the world, not a distraction.</p>
        </article>

        <article className="judges-hl is-safe">
          <span className="judges-hl-tag">Safety and privacy</span>
          <h3>Safe for children by design</h3>
          <ul>
            <li>No accounts, ads or tracking. Progress is saved only in this browser.</li>
            <li>A child’s first name stays on the device. It is never sent to an AI or spoken by an online voice.</li>
            <li>No weight or dieting talk and no calorie counting.</li>
            <li>A safety screen on the device answers worried, medical or dieting questions itself before anything is sent.</li>
            <li>Stated allergies always win, and grown-up steps are marked in every recipe.</li>
          </ul>
        </article>

        <article className="judges-hl is-fun">
          <span className="judges-hl-tag">Made for kids</span>
          <h3>Bright, playful and read aloud</h3>
          <ul>
            <li>Pip, a friendly violet alien guide, plus stickers, chests and trophies along a trail.</li>
            <li>Voices for everything: one voice for lessons and AI answers, and Rosa’s own for recipes.</li>
            <li>Children can talk instead of type, using the microphone button.</li>
            <li>Works on phones, tablets and school Chromebooks, in any modern browser. Free.</li>
          </ul>
        </article>
      </div>
    </section>
  );
}
