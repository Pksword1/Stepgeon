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
