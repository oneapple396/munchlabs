import { useState } from 'react';
import { Showcase } from './Showcase';
import { AudioPreview } from './AudioPreview';
import { PipConceptBoard } from '../art/pipConcepts';
import { ConceptBoard } from '../games/concepts/ConceptBoard';
import { DesignSystem } from './DesignSystem';
import { Buddy, BUDDIES, type BuddyId, type Mood, type Pose } from '../art/Buddy';
import { FoodArt } from '../art/foodArt';
import { Icon } from '../art/icons';
import { Picture, PROP_IDS } from '../art/propArt';
import { FOODS } from '../foods/foods';
import { helpersOf } from '../foods/helpers';
import { GROUPS } from '../foods/types';
import { ItemArt } from '../games/cafe/Cafe';
import { UNITS } from '../learn/units';
import { Burst, Button, GroupBadge, IconButton } from '../ui/ui';
import { Sticker } from '../ui/Sticker';

/** Development only: every picture, shared control and animation state in one place (#/gallery). */
export default function Gallery() {
  const [size, setSize] = useState(120);
  const [burst, setBurst] = useState(0);
  const moods: Mood[] = ['happy', 'wow', 'chew', 'sleep', 'think', 'cheer'];
  const poses: Pose[] = ['rest', 'wave', 'up', 'hold'];
  return (
    <main className="gallery">
      <h1>Gallery (development only)</h1>
      <DesignSystem />
      <ConceptBoard />
      <PipConceptBoard />
      <AudioPreview />
      <Showcase />
      <label>
        Size <input type="range" min={32} max={260} value={size} onChange={(e) => setSize(Number(e.target.value))} /> {size}px
      </label>
      <h2>Foods ({FOODS.length})</h2>
      <div className="gallery-grid">
        {FOODS.map((f) => (
          <figure key={f.id}>
            <FoodArt id={f.id} size={size} />
            <figcaption>
              {f.name}
              <small>{f.groups.join(', ') || 'treat'}</small>
              <small>{helpersOf(f.id).map((h) => h.id).join(' ')}</small>
            </figcaption>
          </figure>
        ))}
      </div>
      <h2>Café states</h2>
      <div className="gallery-grid">
        {(['tomato', 'banana', 'egg', 'chicken', 'pasta'] as const).flatMap((f) =>
          (['raw', 'chopped', 'cooked'] as const).map((p) => (
            <figure key={f + p}>
              <ItemArt item={{ food: f, prep: p }} size={70} />
              <figcaption>
                {f} {p}
              </figcaption>
            </figure>
          )),
        )}
      </div>
      <h2>Friends</h2>
      <div className="gallery-grid">
        {(Object.keys(BUDDIES) as BuddyId[]).map((b) => (
          <Buddy key={b} who={b} size={size} />
        ))}
        {moods.map((m) => (
          <figure key={m}>
            <Buddy mood={m} scarf size={size} />
            <figcaption>{m}</figcaption>
          </figure>
        ))}
        {poses.map((p) => (
          <figure key={p}>
            <Buddy pose={p} scarf size={size} />
            <figcaption>{p}</figcaption>
          </figure>
        ))}
      </div>
      <h2>Props, icons and stickers</h2>
      <div className="gallery-grid">
        {PROP_IDS.map((p) => (
          <figure key={p}>
            <Picture id={p} size={size * 0.7} />
            <figcaption>{p}</figcaption>
          </figure>
        ))}
        {['next', 'back', 'close', 'check', 'speak', 'mute', 'stop', 'replay', 'swap', 'trash', 'info', 'star', 'book', 'trail', 'arcade', 'question', 'bolt', 'grow', 'bone', 'tummy', 'skin', 'knife', 'flame', 'pause', 'lock', 'music', 'music-off'].map((i) => (
          <Icon key={i} id={i} size={36} />
        ))}
        {UNITS[0]!.lessons.map((l, i) => (
          <Sticker key={l.id} id={`sticker-${l.id}`} art={l.icon} label={l.title} empty={i > 5} size={90} />
        ))}
      </div>
      <h2>Controls</h2>
      <div className="gallery-grid">
        {(['blue', 'mint', 'coral', 'violet', 'plain'] as const).map((t) => (
          <Button key={t} tone={t} iconAfter="next">
            {t}
          </Button>
        ))}
        <Button disabled>disabled</Button>
        <IconButton icon="close" label="Close" />
        {GROUPS.map((g, i) => (
          <GroupBadge key={g} group={g} on={i % 2 === 0} />
        ))}
        <span style={{ position: 'relative', width: 120, height: 120 }}>
          <Burst key={burst} show={burst > 0} />
          <Button tone="coral" onClick={() => setBurst(burst + 1)}>
            Burst
          </Button>
        </span>
      </div>
    </main>
  );
}
