/**
 * What happened during one batch of steps, in order, for the corridor view to
 * play back. Pure data, produced alongside applySteps and never saved.
 */
import type { Equipment } from './gear';
export type Segment =
  /** Walking ticks. `enemyAhead` is the type id of the next enemy on this floor ('chest' for a chest, null: the stairs are next),
   * and `stepsLeft` the walking ticks still needed to reach it after this segment (0: it blocks the way now). */
  | { kind: 'walk'; floor: number; steps: number; enemyAhead: string | null; stepsLeft: number }
  /** Combat ticks against one enemy. `startTick` is how many ticks of this fight had passed before (a fight
   * continued from an earlier sync), so swings land on the right ticks. */
  | {
      kind: 'fight';
      floor: number;
      enemy: string;
      ticks: number;
      startTick: number;
      heroSwing: number;
      enemySwing: number;
      outcome: 'won' | 'lost' | 'both' | 'ongoing';
    }
  /** One tick opening a chest; `gold` is what it held (its item, if kept, is on the report). */
  | { kind: 'chest'; floor: number; gold: number }
  /** A found item (drop or chest) went on; `equipment` is everything worn after it. Takes no step. */
  | { kind: 'equip'; item: string; equipment: Equipment }
  | { kind: 'stairs'; toFloor: number }
  | { kind: 'blackout' };

export interface Timeline {
  /** The floor the batch started on. */
  fromFloor: number;
  /** The most recent segments, oldest first (at most TIMELINE_CAP). */
  segments: Segment[];
  /** How many older segments were dropped to stay within the cap. */
  dropped: number;
  /** The gear worn where the kept segments start, if gear went on in the dropped part (null: what was worn when the batch began). */
  fromEquipment: Equipment | null;
}

/** A month of steps stays cheap: only the newest segments are kept. */
export const TIMELINE_CAP = 200;

export function capTimeline(fromFloor: number, segments: Segment[], cap = TIMELINE_CAP): Timeline {
  const dropped = Math.max(0, segments.length - cap);
  let fromEquipment: Equipment | null = null;
  for (let i = 0; i < dropped; i++) {
    const s = segments[i];
    if (s.kind === 'equip') fromEquipment = s.equipment;
  }
  return { fromFloor, segments: dropped > 0 ? segments.slice(dropped) : segments, dropped, fromEquipment };
}

/** Steps a timeline accounts for (every walking and combat tick). */
export function timelineSteps(segments: readonly Segment[]): number {
  let n = 0;
  for (const s of segments) {
    if (s.kind === 'walk') n += s.steps;
    else if (s.kind === 'fight') n += s.ticks;
    else if (s.kind === 'chest') n += 1;
  }
  return n;
}
