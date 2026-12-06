import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { SCENES } from '../learn/live/scenes';
import { actorName } from '../learn/story/StoryStage';
import { STORIES } from '../learn/story/stories';

/** Every word drawn in a lesson's live diagram, over all its sections. */
function wordsIn(lesson: string) {
  const { Scene } = SCENES[lesson]!;
  const words = new Set<string>();
  for (let step = 0; step < 5; step++) {
    const html = renderToStaticMarkup(<svg><Scene step={step} t={1.2} pick={() => {}} picked={null} /></svg>);
    for (const m of html.matchAll(/<text[^>]*>([^<]*)<\/text>/g)) words.add(m[1]!.trim());
  }
  return [...words].join(' | ');
}

// Children may not know a body part by sight, so each diagram writes its name on it.
const NAMED: Record<string, string[]> = {
  'fuel-why-eat': ['Brain', 'Heart', 'Lungs', 'Stomach'],
  'fuel-journey': ['Mouth', 'Food pipe', '(esophagus)', 'Stomach', 'Small intestine', 'Large', 'intestine', 'Villi', 'Blood vessel'],
  'fuel-carbs': ['Body cell', 'Brain cell', 'Blood vessel', 'Intestine'],
  'fuel-building': ['Stomach and intestine', 'Blood', 'Body cell'],
  'move-muscles': ['Bone', 'Tendon', 'Biceps', 'Triceps', 'Heart', 'Muscle fibers'],
  'move-carbs': ['Gut'],
  'move-fiber': ['Gut lining', 'Gut bacteria'],
  'move-fats': ['Stored fat', 'Cell wall'],
  'color-calcium': ['Bone', 'Builder cells'],
  'color-iron': ['Lungs', 'Body cells', 'Red blood cell', 'Hemoglobin'],
  'color-c': ['Skin'],
  'color-a': ['Eye', 'Pupil', 'Retina', 'Nerve to', 'the brain', 'Liver'],
  'color-water': ['Your body'],
  'detect-salt': ['Nerve', 'Muscle'],
  'detect-juice': ['Sugar in your blood'],
  'explore-senses': ['Tongue', 'Taste bud', 'Nerve', 'Brain', 'Nose', 'Mouth'],
  'explore-texture': ['Plant cells'],
};

describe('body parts are named on the diagrams', () => {
  for (const [lesson, names] of Object.entries(NAMED)) {
    it(`${lesson} names its parts`, () => {
      const words = wordsIn(lesson);
      for (const name of names) expect(words, name).toContain(name);
    });
  }

  it('story pictures of body parts always carry their name', () => {
    expect(actorName({ art: 'stomach', x: 0, y: 0 })).toBe('Stomach');
    const parts = ['lungs', 'heart', 'brain', 'stomach', 'intestine', 'blood', 'muscle', 'bone', 'cell', 'eye', 'mouth', 'nose'];
    for (const story of Object.values(STORIES))
      for (const beat of story.beats) for (const a of beat.actors) if (parts.includes(a.art)) expect(actorName(a), `${story.title}: ${a.art}`).toBeTruthy();
  });
});
