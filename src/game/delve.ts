import { floorCost, goldForFloor, MAX_FLOORS_PER_APPLY, stepMultiplier } from './balance';
import type { DelveReport, GameState } from './types';

function sanitizeSteps(steps: number): number {
  if (!Number.isFinite(steps) || steps <= 0) return 0;
  return Math.floor(steps);
}

/**
 * Convert real-world steps into dungeon progress, auto-clearing floors and
 * collecting gold. Pure: returns a new state and a report of what happened.
 */
export function applySteps(
  state: GameState,
  rawSteps: number,
): { state: GameState; report: DelveReport } {
  const steps = sanitizeSteps(rawSteps);
  const progress = Math.floor(steps * stepMultiplier(state.upgrades.boots));

  let floor = state.floor;
  let floorProgress = state.floorProgress + progress;
  let goldEarned = 0;
  let floorsCleared = 0;

  while (floorsCleared < MAX_FLOORS_PER_APPLY && floorProgress >= floorCost(floor)) {
    floorProgress -= floorCost(floor);
    goldEarned += goldForFloor(floor);
    floor += 1;
    floorsCleared += 1;
  }

  return {
    state: {
      ...state,
      floor,
      floorProgress,
      gold: state.gold + goldEarned,
      totalSteps: state.totalSteps + steps,
    },
    report: {
      steps,
      progress,
      floorsCleared,
      goldEarned,
      fromFloor: state.floor,
      toFloor: floor,
    },
  };
}
