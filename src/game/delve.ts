import {
  DEFAULT_BALANCE,
  enemyAttack,
  enemyCrit,
  enemyDodge,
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
import { floorPool, gearStats, ownedItems, takeItem, type Equipment } from './gear';
import { nextRandom } from './rng';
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
 * forward by Speed or, while an enemy blocks the way, is one tick of combat.
 * Beating an enemy pays gold; HP at 0 is a blackout. If both fall on the same
 * step the hero gets the gold, then blacks out. A beaten enemy may drop an
 * item, which goes on if it beats what is worn.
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
  const speed = heroSpeed(start.upgrades, perm, b);
  const enemyCount = b.enemyPositions.length;
  // Hero fight stats change only when a dropped item goes on.
  const fightStats = (eq: Equipment) => {
    const g = gearStats(eq, b);
    return { ...g, atk: heroAttack(start.upgrades, perm, b, g.attack) };
  };
  let hero = fightStats(start.equipment);

  let s: GameState = start;
  let left = steps;
  let floorsCleared = 0;
  let enemiesDefeated = 0;
  let goldEarned = 0;
  let blackouts = 0;
  let deepest = start.floor;
  const itemsFound: string[] = [];

  while (left > 0) {
    if (s.enemyHp !== null) {
      // Fight: each step is a tick; each side swings on its own interval, and
      // each swing may be dodged, crit and softened by armor (see fightTicks).
      const idx = s.nextEnemy;
      const eSwing = enemySwing(s.floor, idx, b);
      const t0 = s.fightTicks;
      const fight = fightTicks(
        { hp: s.hp, attack: hero.atk, swing: hero.swing, armor: hero.armor, dodge: hero.dodge, crit: hero.crit },
        {
          hp: s.enemyHp,
          attack: enemyAttack(s.floor, idx, b),
          swing: eSwing,
          armor: 0,
          dodge: enemyDodge(s.floor, idx, b),
          crit: enemyCrit(s.floor, idx, b),
        },
        t0,
        left,
        s.rng,
        b.gear.critMultiplier,
      );
      const { enemyHp, hp, rng, ticks } = fight;
      left -= ticks;
      record?.push({
        kind: 'fight',
        floor: s.floor,
        enemy: enemyTypeId(s.floor, idx, b),
        ticks,
        startTick: t0,
        heroSwing: hero.swing,
        enemySwing: eSwing,
        outcome: enemyHp === 0 ? (hp === 0 ? 'both' : 'won') : hp === 0 ? 'lost' : 'ongoing',
      });
      s = { ...s, enemyHp, hp, fightTicks: t0 + ticks, rng };
      if (enemyHp === 0) {
        const gold = enemyGold(s.floor, idx, perm, b);
        goldEarned += gold;
        enemiesDefeated += 1;
        s = { ...s, gold: s.gold + gold, enemyHp: null, fightTicks: 0, nextEnemy: idx + 1 };
        const drop = rollDrop(s, b);
        s = drop.state;
        if (drop.item) {
          itemsFound.push(drop.item);
          record?.push({ kind: 'drop', item: drop.item });
          hero = fightStats(s.equipment);
        }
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
      itemsFound,
    },
  };
}

/** One side of a fight. */
interface Fighter {
  hp: number;
  /** Damage per swing before the other side's armor. */
  attack: number;
  /** Ticks between swings, counted from the fight's first tick. */
  swing: number;
  /** Taken off every hit received, down to 0. */
  armor: number;
  /** Chance to dodge each swing received. */
  dodge: number;
  /** Chance that each own swing is a crit. */
  crit: number;
}

/**
 * Up to `maxTicks` ticks of a fight that has already lasted `t0` ticks, until
 * one side falls (same-tick swings land together). Rolls are drawn in tick
 * order, the hero's swing first, and only when a chance is above 0. Ticks
 * with no swing are skipped in one go, so a fight costs one loop per swing.
 */
function fightTicks(
  hero: Fighter,
  enemy: Fighter,
  t0: number,
  maxTicks: number,
  rngStart: number,
  critMultiplier: number,
): { hp: number; enemyHp: number; ticks: number; rng: number } {
  let rng = rngStart;
  const roll = (chance: number) => {
    if (chance <= 0) return false;
    const r = nextRandom(rng);
    rng = r.state;
    return r.value < chance;
  };
  const hit = (from: Fighter, to: Fighter) =>
    roll(to.dodge) ? 0 : Math.max(0, (roll(from.crit) ? Math.round(from.attack * critMultiplier) : from.attack) - to.armor);
  let hp = hero.hp;
  let enemyHp = enemy.hp;
  const end = t0 + maxTicks;
  let t = t0;
  while (hp > 0 && enemyHp > 0) {
    const next = Math.min((Math.floor(t / hero.swing) + 1) * hero.swing, (Math.floor(t / enemy.swing) + 1) * enemy.swing);
    if (next > end) {
      t = end;
      break;
    }
    t = next;
    const toEnemy = t % hero.swing === 0 ? hit(hero, enemy) : 0;
    const toHero = t % enemy.swing === 0 ? hit(enemy, hero) : 0;
    enemyHp = Math.max(0, enemyHp - toEnemy);
    hp = Math.max(0, hp - toHero);
  }
  return { hp, enemyHp, ticks: t - t0, rng };
}

/**
 * A beaten enemy drops an item with the drop chance: one the hero doesn't own
 * yet, picked evenly from the floor's pool (nothing if they own it all). It
 * goes on or into the bag (takeItem). Two draws when it drops, one when not.
 */
function rollDrop(start: GameState, b: Balance): { state: GameState; item: string | null } {
  if (b.gear.dropChance <= 0) return { state: start, item: null };
  const roll = nextRandom(start.rng);
  const s = { ...start, rng: roll.state };
  if (roll.value >= b.gear.dropChance) return { state: s, item: null };
  const owned = new Set(ownedItems(s));
  const pool = floorPool(s.floor, b).filter((id) => !owned.has(id));
  if (pool.length === 0) return { state: s, item: null };
  const pick = nextRandom(s.rng);
  const item = pool[Math.floor(pick.value * pool.length)];
  return { state: takeItem({ ...s, rng: pick.state }, item, b), item };
}
