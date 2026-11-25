import type { ComponentType } from 'react';
import type { Activity, ActivityProps } from '../types';
import { Day } from './Day';
import { Market } from './Market';
import { Mixer } from './Mixer';
import { Plate } from './Plate';
import { Rainbow } from './Rainbow';
import { Scanner } from './Scanner';
import { Trail } from './Trail';

/** One view per activity kind. A future chapter reuses these with new data, or adds a kind here. */
export const ACTIVITY_VIEWS = { day: Day, trail: Trail, market: Market, scanner: Scanner, rainbow: Rainbow, mixer: Mixer, plate: Plate } as unknown as Record<Activity['kind'], ComponentType<ActivityProps>>;
