import { useState } from 'react';
import { Backdrop, type BackdropId } from '../art/Backdrop';
import { Buddy, BUDDIES, type BuddyId, type Mood, type Pose } from '../art/Buddy';
import { FoodArt } from '../art/foodArt';
import { Icon } from '../art/icons';
import { Landmark } from '../art/Landmark';
import { Picture, PROP_IDS } from '../art/propArt';
import { FOODS } from '../foods/foods';
import { helpersOf } from '../foods/helpers';
import { GROUPS } from '../foods/types';
import { CHAPTERS } from '../lessons/curriculum';
import { Burst, Button, GroupBadge, IconButton } from '../ui/ui';

/** Development only: every picture, shared control and animation state in one place (#/gallery). */
export default function Gallery() {
  const [size, setSize] = useState(120);
  const [burst, setBurst] = useState(0);
  const moods: Mood[] = ['happy', 'wow', 'chew', 'sleep', 'think', 'cheer'];
  const poses: Pose[] = ['rest', 'wave', 'up', 'hold'];
  const scenes: BackdropId[] = ['morning', 'day', 'evening', 'night', 'trail', 'market', 'lab', 'garden', 'kitchen', 'picnic'];
  return (
    <main className="gallery">
      <h1>Gallery (development only)</h1>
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
      <h2>Props and icons</h2>
      <div className="gallery-grid">
        {PROP_IDS.map((p) => (
          <Picture key={p} id={p} size={size * 0.7} />
        ))}
        {['next', 'back', 'close', 'check', 'speak', 'mute', 'stop', 'replay', 'shuffle', 'swap', 'trash', 'info', 'star', 'book', 'trail', 'arcade', 'question', 'bolt', 'grow', 'bone', 'tummy', 'skin'].map((i) => (
          <Icon key={i} id={i} size={36} />
        ))}
      </div>
      <h2>Places</h2>
      <div className="gallery-grid">
        {CHAPTERS.map((c) => (
          <span key={c.id} style={{ width: size }}>
            <Landmark id={c.id} />
            <Landmark id={c.id} pale />
          </span>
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
      <h2>Backdrops</h2>
      <div className="gallery-scenes">
        {scenes.map((s) => (
          <figure key={s}>
            <Backdrop id={s} />
            <figcaption>{s}</figcaption>
          </figure>
        ))}
      </div>
    </main>
  );
}
