/**
 * All tuning numbers live here. Keep every formula pure and cheap.
 */

/** Progress points needed to clear a floor. */
export const FLOOR_BASE_COST = 200;
export const FLOOR_COST_GROWTH = 1.12;

/** Gold awarded for clearing a floor. */
export const FLOOR_BASE_GOLD = 5;
export const FLOOR_GOLD_PER_FLOOR = 2;

/** Boots of Striding upgrade. */
export const BOOTS_BONUS_PER_LEVEL = 0.25;
export const BOOTS_BASE_COST = 25;
export const BOOTS_COST_GROWTH = 1.8;

/** Safety cap on floors resolved in a single applySteps call. */
export const MAX_FLOORS_PER_APPLY = 10_000;

export function floorCost(floor: number): number {
  return Math.round(FLOOR_BASE_COST * FLOOR_COST_GROWTH ** (floor - 1));
}

export function goldForFloor(floor: number): number {
  return FLOOR_BASE_GOLD + FLOOR_GOLD_PER_FLOOR * floor;
}

export function stepMultiplier(bootsLevel: number): number {
  return 1 + BOOTS_BONUS_PER_LEVEL * bootsLevel;
}

export function bootsCost(level: number): number {
  return Math.round(BOOTS_BASE_COST * BOOTS_COST_GROWTH ** level);
}
