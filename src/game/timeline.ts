/**
 * What happened during one batch of steps, in order, for the corridor view to
 * play back. Pure data, produced alongside applySteps and never saved.
 */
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
  | { kind: 'stairs'; toFloor: number }
  | { kind: 'blackout' };

export interface Timeline {
  /** The floor the batch started on. */
  fromFloor: number;
  /** The most recent segments, oldest first (at most TIMELINE_CAP). */
  segments: Segment[];
  /** How many older segments were dropped to stay within the cap. */
  dropped: number;
}

/** A month of steps stays cheap: only the newest segments are kept. */
export const TIMELINE_CAP = 200;

export function capTimeline(fromFloor: number, segments: Segment[], cap = TIMELINE_CAP): Timeline {
  const dropped = Math.max(0, segments.length - cap);
  return { fromFloor, segments: dropped > 0 ? segments.slice(dropped) : segments, dropped };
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
