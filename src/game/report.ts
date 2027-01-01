import { biomeBlock, biomeName, DEFAULT_BALANCE, type Balance } from './balance';
import type { Components, DelveReport, GameState, WalkReport } from './types';

/** Component counts added up (kinds in either). */
export function addComponents(a: Components, b: Components): Components {
  const out: Components = { ...a };
  for (const [k, n] of Object.entries(b)) out[k] = (out[k] ?? 0) + n;
  return out;
}

/** Two reports in a row as one: totals add up, `from` is the first's, `to` the second's. */
export function mergeReports(a: DelveReport, b: DelveReport): DelveReport {
  return {
    steps: a.steps + b.steps,
    fromFloor: a.fromFloor,
    toFloor: b.toFloor,
    deepestFloor: Math.max(a.deepestFloor, b.deepestFloor),
    floorsCleared: a.floorsCleared + b.floorsCleared,
    enemiesDefeated: a.enemiesDefeated + b.enemiesDefeated,
    goldEarned: a.goldEarned + b.goldEarned,
    blackouts: a.blackouts + b.blackouts,
    itemsFound: [...a.itemsFound, ...b.itemsFound],
    chestsOpened: a.chestsOpened + b.chestsOpened,
    itemsSold: a.itemsSold + b.itemsSold,
    saleGold: a.saleGold + b.saleGold,
    componentsGained: addComponents(a.componentsGained, b.componentsGained),
    setsCompleted: [...a.setsCompleted, ...b.setsCompleted],
    logbookWritten: [...a.logbookWritten, ...b.logbookWritten],
    homestonesEarned: a.homestonesEarned + b.homestonesEarned,
  };
}

/**
 * Add a walk to the "While you walked…" card. A walk with no steps changes
 * nothing; with no card yet, the walk starts one that counts from `now` (ISO).
 */
export function addToWalkReport(state: GameState, report: DelveReport, now: string): GameState {
  if (report.steps <= 0) return state;
  const card = state.walkReport;
  const walkReport: WalkReport = card ? { ...mergeReports(card, report), since: card.since } : { ...report, since: now };
  return { ...state, walkReport };
}

/** The player has seen the card ("Got it"). */
export function dismissWalkReport(state: GameState): GameState {
  return state.walkReport === null ? state : { ...state, walkReport: null };
}

/** A biome's name after "the": "the Sunken Crypt", and "the Abyss" for "The Abyss". */
export function theBiome(name: string): string {
  return name.startsWith('The ') ? `the ${name.slice(4)}` : `the ${name}`;
}

/**
 * The card's biome line: "Reached the Sunken Crypt" when the deepest floor is in a
 * later biome block than the floor the card started on (a repeated biome on a later lap counts), else null.
 */
export function reachedBiomeLine(report: DelveReport, b: Balance = DEFAULT_BALANCE): string | null {
  if (biomeBlock(report.deepestFloor, b) <= biomeBlock(report.fromFloor, b)) return null;
  return `Reached ${theBiome(biomeName(report.deepestFloor, b))}`;
}
