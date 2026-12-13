import {
  DEFAULT_BALANCE,
  enemyAttack,
  enemyGold,
  enemyMaxHp,
  enemyPosition,
  floorLength,
  heroAttack,
  heroMaxHp,
  heroSpeed,
  type Balance,
} from './balance';
import type { DelveReport, GameState } from './types';

function sanitizeSteps(steps: number): number {
  if (!Number.isFinite(steps) || steps <= 0) return 0;
  return Math.floor(steps);
}

/** Back to the start of floor 1 with full HP. Gold and upgrades are kept. */
export function blackout(state: GameState, b: Balance = DEFAULT_BALANCE): GameState {
  return {
    ...state,
    floor: 1,
    distance: 0,
    nextEnemy: 0,
    enemyHp: null,
    hp: heroMaxHp(state.upgrades, state.prestige.upgrades, b),
  };
}

/**
 * Turn real-world steps into dungeon progress. Each step either moves the hero
 * forward by Speed or, while an enemy blocks the way, is one round of combat
 * (both sides hit at once). Beating an enemy pays gold; HP at 0 is a blackout.
 * If both fall on the same step the hero gets the gold, then blacks out.
 *
 * Pure and deterministic. Steps are resolved in bulk (whole walks to the next
 * enemy, whole fights) so a month of steps stays cheap, with the same result
 * as resolving them one at a time.
 */
export function applySteps(
  start: GameState,
  rawSteps: number,
  b: Balance = DEFAULT_BALANCE,
): { state: GameState; report: DelveReport } {
  const steps = sanitizeSteps(rawSteps);
  const perm = start.prestige.upgrades;
  const atk = heroAttack(start.upgrades, perm, b);
  const speed = heroSpeed(start.upgrades, perm, b);
  const enemyCount = b.enemyPositions.length;

  let s: GameState = start;
  let left = steps;
  let floorsCleared = 0;
  let enemiesDefeated = 0;
  let goldEarned = 0;
  let blackouts = 0;
  let deepest = start.floor;

  while (left > 0) {
    if (s.enemyHp !== null) {
      // Fight: rounds until one side falls, or until the steps run out.
      const eAtk = enemyAttack(s.floor, s.nextEnemy, b);
      const toKill = Math.ceil(s.enemyHp / atk);
      const toDie = Math.ceil(s.hp / eAtk);
      const rounds = Math.min(toKill, toDie, left);
      left -= rounds;
      const enemyHp = Math.max(0, s.enemyHp - rounds * atk);
      const hp = Math.max(0, s.hp - rounds * eAtk);
      s = { ...s, enemyHp, hp };
      if (enemyHp === 0) {
        const gold = enemyGold(s.floor, s.nextEnemy, perm, b);
        goldEarned += gold;
        enemiesDefeated += 1;
        s = { ...s, gold: s.gold + gold, enemyHp: null, nextEnemy: s.nextEnemy + 1 };
      }
      if (hp === 0) {
        blackouts += 1;
        s = blackout(s, b);
      }
      continue;
    }

    // Walk toward the next enemy, or the stairs once they're all beaten.
    const enemyAhead = s.nextEnemy < enemyCount;
    const target = enemyAhead ? enemyPosition(s.floor, s.nextEnemy, b) : floorLength(s.floor, b);
    const needed = Math.max(0, Math.ceil((target - s.distance) / speed - 1e-9));
    if (needed > left) {
      s = { ...s, distance: s.distance + left * speed };
      left = 0;
      break;
    }
    left -= needed;
    if (enemyAhead) {
      s = { ...s, distance: target, enemyHp: enemyMaxHp(s.floor, s.nextEnemy, b) };
    } else {
      const floor = s.floor + 1;
      floorsCleared += 1;
      deepest = Math.max(deepest, floor);
      s = { ...s, floor, distance: 0, nextEnemy: 0, deepestFloor: Math.max(s.deepestFloor, floor) };
    }
  }

  const state: GameState = {
    ...s,
    totalSteps: start.totalSteps + steps,
    records: {
      deepestFloor: Math.max(s.records.deepestFloor, s.deepestFloor),
      blackouts: start.records.blackouts + blackouts,
      enemiesDefeated: start.records.enemiesDefeated + enemiesDefeated,
    },
  };
  return {
    state,
    report: {
      steps,
      fromFloor: start.floor,
      toFloor: state.floor,
      deepestFloor: deepest,
      floorsCleared,
      enemiesDefeated,
      goldEarned,
      blackouts,
    },
  };
}
