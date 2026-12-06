import { useEffect, useState } from 'react';
import { play } from '../audio/sound';
import { narrator, useNarration } from '../narration/narration';
import { ReadNow } from './ReadScreen';
import { introText } from './speech';
import { Title, useContinue, type Props } from './screens';
import { StoryStage } from './story/StoryStage';

/**
 * The story page, second in every lesson: a real experiment a scientist did (or a short story), told in parts. The
 * stage acts out the part being read; while it is read aloud it follows the reading, otherwise the child moves through
 * the parts with Back and Next part.
 */
export function Story({ screen, ctl }: Props<'story'>) {
  const [chosen, setChosen] = useState(0);
  const { speaking, text, part } = useNarration();
  useContinue(ctl, true);
  const intro = introText(screen);
  const reading = speaking && text === intro;
  // Part 0 is the title; part 1 is the first part of the story.
  const active = reading ? Math.max(0, Math.min(screen.beats.length - 1, part - 1)) : chosen;
  useEffect(() => {
    if (reading) setChosen(Math.max(0, part - 1));
  }, [reading, part]);
  const beat = screen.beats[active]!;
  return (
    <div className="screen screen-read screen-story">
      <span className={`story-kind is-${screen.tag.split(' ')[0]!.toLowerCase()}`}>
        {screen.tag}
        {screen.when && <b> · {screen.when}</b>}
      </span>
      <Title>{screen.title}</Title>
      <div className="read-layout has-stage text-under">
        <figure className="live-stage story-figure">
          <div className="live-frame">
            <StoryStage beat={beat} n={active} label={`Part ${active + 1}: ${beat.head}`} />
            <span className="live-now" aria-hidden="true">
              <i>{active + 1}</i> {beat.head}
            </span>
          </div>
        </figure>
        <ReadNow
          sections={screen.beats}
          at={active}
          reading={reading}
          go={(i) => {
            play('tap');
            setChosen(i);
            if (reading) narrator.stop();
          }}
        />
      </div>
    </div>
  );
}
