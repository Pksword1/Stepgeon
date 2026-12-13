import {
  DEFAULT_BALANCE,
  enemyAttack,
  enemyGold,
  enemyMaxHp,
  enemyPosition,
  enemySwing,
  enemyTypeId,
  floorLength,
  heroAttack,
  heroMaxHp,
  heroSpeed,
  type Balance,
} from './balance';
import { capTimeline, type Segment, type Timeline } from './timeline';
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
    fightTicks: 0,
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
  return resolveSteps(start, rawSteps, b, null);
}

/**
 * applySteps, plus the timeline of what happened in order (for the corridor
 * view). Same state and report as applySteps.
 */
export function applyStepsWithTimeline(
  start: GameState,
  rawSteps: number,
  b: Balance = DEFAULT_BALANCE,
): { state: GameState; report: DelveReport; timeline: Timeline } {
  const segments: Segment[] = [];
  const result = resolveSteps(start, rawSteps, b, segments);
  return { ...result, timeline: capTimeline(start.floor, segments) };
}

function resolveSteps(
  start: GameState,
  rawSteps: number,
  b: Balance,
  record: Segment[] | null,
): { state: GameState; report: DelveReport } {
  const steps = sanitizeSteps(rawSteps);
  const perm = start.prestige.upgrades;
  const atk = heroAttack(start.upgrades, perm, b);
  const speed = heroSpeed(start.upgrades, perm, b);
  const heroSwing = Math.max(1, Math.round(b.heroSwing));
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
      // Fight: each step is a tick. The hero swings every heroSwing ticks and
      // the enemy every enemySwing ticks, counted from the fight's first tick;
      // swings on the same tick land together. Resolve ticks until one side
      // falls, or until the steps run out.
      const eAtk = enemyAttack(s.floor, s.nextEnemy, b);
      const eSwing = enemySwing(s.floor, s.nextEnemy, b);
      const t0 = s.fightTicks;
      const swingsBy = (ticks: number, every: number) => Math.floor(ticks / every);
      const ticksUntil = (swings: number, every: number) => (swingsBy(t0, every) + swings) * every - t0;
      const toKill = ticksUntil(Math.ceil(s.enemyHp / atk), heroSwing);
      const toDie = ticksUntil(Math.ceil(s.hp / eAtk), eSwing);
      const rounds = Math.min(toKill, toDie, left);
      left -= rounds;
      const t1 = t0 + rounds;
      const heroHits = swingsBy(t1, heroSwing) - swingsBy(t0, heroSwing);
      const enemyHits = swingsBy(t1, eSwing) - swingsBy(t0, eSwing);
      const enemyHp = Math.max(0, s.enemyHp - heroHits * atk);
      const hp = Math.max(0, s.hp - enemyHits * eAtk);
      record?.push({
        kind: 'fight',
        floor: s.floor,
        enemy: enemyTypeId(s.floor, s.nextEnemy, b),
        ticks: rounds,
        startTick: t0,
        heroSwing,
        enemySwing: eSwing,
        outcome: enemyHp === 0 ? (hp === 0 ? 'both' : 'won') : hp === 0 ? 'lost' : 'ongoing',
      });
      s = { ...s, enemyHp, hp, fightTicks: t1 };
      if (enemyHp === 0) {
        const gold = enemyGold(s.floor, s.nextEnemy, perm, b);
        goldEarned += gold;
        enemiesDefeated += 1;
        s = { ...s, gold: s.gold + gold, enemyHp: null, fightTicks: 0, nextEnemy: s.nextEnemy + 1 };
      }
      if (hp === 0) {
        blackouts += 1;
        record?.push({ kind: 'blackout' });
        s = blackout(s, b);
      }
      continue;
    }

    // Walk toward the next enemy, or the stairs once they're all beaten.
    const enemyAhead = s.nextEnemy < enemyCount;
    const target = enemyAhead ? enemyPosition(s.floor, s.nextEnemy, b) : floorLength(s.floor, b);
    const needed = Math.max(0, Math.ceil((target - s.distance) / speed - 1e-9));
    const ahead = enemyAhead ? enemyTypeId(s.floor, s.nextEnemy, b) : null;
    const walked = Math.min(needed, left);
    if (walked > 0) {
      record?.push({ kind: 'walk', floor: s.floor, steps: walked, enemyAhead: ahead, stepsLeft: needed - walked });
    }
    if (needed > left) {
      s = { ...s, distance: s.distance + left * speed };
      left = 0;
      break;
    }
    left -= needed;
    if (enemyAhead) {
      s = { ...s, distance: target, enemyHp: enemyMaxHp(s.floor, s.nextEnemy, b), fightTicks: 0 };
    } else {
      const floor = s.floor + 1;
      floorsCleared += 1;
      deepest = Math.max(deepest, floor);
      record?.push({ kind: 'stairs', toFloor: floor });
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
