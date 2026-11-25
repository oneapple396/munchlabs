import { useEffect, useReducer } from 'react';
import { GROUP_INFO, groupsCovered } from '../../foods/foods';
import { GROUPS } from '../../foods/types';
import { makePlate, plateReducer, type PlateAction, type PlateState } from '../../plate/model';
import { PlateBoard } from '../../plate/PlateBoard';
import { GroupBadge } from '../../ui/ui';
import type { ActivityProps, PlateActivity } from '../types';

export const FIRST_PLATE_MAX = 6;

export function Plate({ activity, state, setState, say, find }: ActivityProps<PlateActivity>) {
  const [plate, send] = useReducer(plateReducer, (state as PlateState | undefined) ?? makePlate());
  useEffect(() => {
    if (plate !== state) setState(plate);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when the plate itself changes
  }, [plate]);
  const covered = groupsCovered(plate.items.map((i) => i.food));

  const dispatch = (a: PlateAction) => {
    send(a);
    if (a.type !== 'add') return;
    find('plate:first');
    const after = groupsCovered([...plate.items.map((i) => i.food), a.food]);
    const fresh = after.find((g) => !covered.includes(g));
    if (fresh) window.setTimeout(() => say(after.length === 3 ? 'Three groups already! What a varied plate.' : `${GROUP_INFO[fresh].name} joined the plate!`, 'cheer'), 0);
  };

  return (
    <div className="lesson-plate">
      <PlateBoard
        plate={plate}
        dispatch={dispatch}
        foods={activity.foods}
        max={FIRST_PLATE_MAX}
        say={say}
        side={
          <div className="badge-row badge-col" aria-label="Groups on your plate">
            {GROUPS.map((g) => (
              <GroupBadge key={g} group={g} on={covered.includes(g)} size={44} />
            ))}
          </div>
        }
        footer={<span className="tools-hint">{plate.items.length ? 'Tap a food on the plate to change it.' : activity.prompt}</span>}
      />
    </div>
  );
}
