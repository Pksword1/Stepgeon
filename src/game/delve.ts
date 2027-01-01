import {
  biomeAt,
  DEFAULT_BALANCE,
  enemyAttack,
  enemyCrit,
  enemyDodge,
  enemyGold,
  enemyMaxHp,
  enemyPosition,
  enemySwing,
  enemyTypeId,
  floorEnemyGold,
  floorLength,
  heroAttack,
  heroMaxHp,
  heroSpeed,
  type Balance,
} from './balance';
import { floorTier, gainItem, SLOTS, gearStats, lootItem, lootTable, wornSet, type LootTable } from './gear';
import { earnHomestones, nextPotionEnd, potionBonus, wearOff } from './hometown';
import { drawFindIn, logbookBonus, logKill, nextPlace } from './logbook';
import { addComponents } from './report';
import { nextRandom } from './rng';
import { capTimeline, type Segment, type Timeline } from './timeline';
import type { DelveReport, GameState } from './types';

/** The id the timeline uses for a chest ahead (where an enemy type id would be). */
export const CHEST = 'chest';

function sanitizeSteps(steps: number): number {
  if (!Number.isFinite(steps) || steps <= 0) return 0;
  return Math.floor(steps);
}

/**
 * The hero starts `floor` (by the stairs, a blackout or prestige): at its
 * start, nothing beaten yet, and a chest stands on it with the chest chance.
 */
export function startFloor(state: GameState, floor: number, b: Balance = DEFAULT_BALANCE): GameState {
  const s = { ...state, floor, distance: 0, nextEnemy: 0, enemyHp: null, fightTicks: 0, chest: false };
  const chance = b.gear.chestChance + logbookBonus(s.logbook, b).chest;
  if (chance <= 0) return s;
  const roll = nextRandom(s.rng);
  return { ...s, rng: roll.state, chest: roll.value < chance };
}

/** Distance from the floor's start to its chest spot. */
export function chestPosition(floor: number, b: Balance = DEFAULT_BALANCE): number {
  return Math.round(floorLength(floor, b) * b.gear.chestPosition);
}

/** Back to the start of floor 1 with full HP. Gold and upgrades are kept. */
export function blackout(state: GameState, b: Balance = DEFAULT_BALANCE): GameState {
  return startFloor({ ...state, hp: heroMaxHp(state.upgrades, state.prestige.upgrades, b) }, 1, b);
}

/**
 * Turn real-world steps into dungeon progress. Each step either moves the hero
 * forward by Speed or, while an enemy blocks the way, is one tick of combat.
 * Beating an enemy pays gold; HP at 0 is a blackout. If both fall on the same
 * step the hero gets the gold, then blacks out. A beaten enemy may drop an
 * item, which goes on if it beats what is worn. A chest on the floor stops the
 * hero like an enemy, and the next step opens it.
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
  const enemyCount = b.enemyPositions.length;
  // Hero stats change only when a dropped item goes on (a Swift set changes Speed too),
  // when a creature or item entry is written (Attack, gold), and when a potion ends.
  const fightStats = (st: GameState) => {
    const g = gearStats(st.equipment, b);
    const lb = logbookBonus(st.logbook, b);
    const potion = potionBonus(st.hometown, b);
    return {
      ...g,
      atk: heroAttack(start.upgrades, perm, b, g.attack, lb.attack * potion.attack),
      walk: heroSpeed(start.upgrades, perm, b, g.speed * potion.speed),
      gold: lb.gold,
    };
  };
  let hero = fightStats(start);

  let s: GameState = start;
  /** Steps left until a potion ends or the batch does, and the steps of the batch after that. */
  let left = 0;
  let later = steps;
  let floorsCleared = 0;
  let enemiesDefeated = 0;
  let goldEarned = 0;
  let blackouts = 0;
  let chestsOpened = 0;
  let itemsSold = 0;
  let saleGold = 0;
  let deepest = start.floor;
  /** Steps used up when the run last reached a new deepest floor in this walk, or null. */
  let deeperAt: number | null = null;
  /** New deepest floors of the run, and the steps used up when the lifetime record opened the Hometown (null: not yet). */
  let newFloors = 0;
  let townAt: number | null = start.records.deepestFloor >= b.hometown.floor ? 0 : null;
  const itemsFound: string[] = [];
  const setsCompleted: number[] = [];
  const logbookWritten: string[] = [];
  let componentsGained: Record<string, number> = {};
  /** Gather components: carried and counted on the report. */
  const gather = (got: Record<string, number>) => {
    if (Object.keys(got).length === 0) return;
    s = { ...s, components: addComponents(s.components, got) };
    componentsGained = addComponents(componentsGained, got);
  };
  /** Find an item: kept or sold; the hero's fight stats follow what is worn. */
  const find = (id: string) => {
    const before = wornSet(s.equipment, b);
    const entries = s.logbook.items.length;
    const worn = s.equipment;
    const gain = gainItem(s, id, b);
    s = gain.state;
    if (SLOTS.some((slot) => s.equipment[slot] === id && worn[slot] !== id)) record?.push({ kind: 'equip', item: id, equipment: s.equipment });
    if (s.logbook.items.length > entries) logbookWritten.push(s.logbook.items[s.logbook.items.length - 1]);
    const after = wornSet(s.equipment, b);
    if (after && after.pieces >= 3 && !(before && before.tier === after.tier && before.pieces >= 3)) setsCompleted.push(after.tier);
    if (gain.kept) itemsFound.push(id);
    itemsSold += gain.sold;
    saleGold += gain.gold;
    goldEarned += gain.gold;
    hero = fightStats(s);
  };
  /** Walk `n` steps; a place in the biome may be found on the way (returns true when one is). */
  const findPlace = (n: number): boolean => {
    const biome = biomeAt(s.floor, b).id;
    if (n <= 0 || nextPlace(s.logbook, biome, b) === null) return false;
    if (s.logbook.findIn === null) s = drawFindIn(s, b); // not reached: drawn before walking
    const findIn = (s.logbook.findIn as number) - n;
    if (findIn > 0) {
      s = { ...s, logbook: { ...s.logbook, findIn } };
      return false;
    }
    const place = nextPlace(s.logbook, biome, b) as string;
    s = { ...s, logbook: { ...s.logbook, places: [...s.logbook.places, place], findIn: null } };
    logbookWritten.push(place);
    hero = fightStats(s);
    return true;
  };

  // A potion that ends inside the batch splits it there: the rest goes at the new Attack and Speed.
  while (later > 0) {
    const span = Math.min(later, nextPotionEnd(s.hometown));
    left = span;
    later -= span;
    hero = fightStats(s);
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
          const gold = enemyGold(s.floor, idx, perm, b, hero.gold);
          goldEarned += gold;
          enemiesDefeated += 1;
          s = { ...s, gold: s.gold + gold, enemyHp: null, fightTicks: 0, nextEnemy: idx + 1 };
          const logged = logKill(s, enemyTypeId(s.floor, idx, b), b);
          s = logged.state;
          if (logged.written) {
            logbookWritten.push(logged.written);
            hero = fightStats(s);
          }
          const table = lootTable(enemyTypeId(s.floor, idx, b), b);
          const drop = rollLoot(s, table, b);
          s = drop.state;
          if (drop.item) find(drop.item);
          const parts = rollComponents(s, table, b);
          s = parts.state;
          gather(parts.got);
        }
        if (hp === 0) {
          blackouts += 1;
          record?.push({ kind: 'blackout' });
          s = blackout(s, b);
        }
        continue;
      }

      // Walk toward the next enemy, or the stairs once they're all beaten; an unopened chest before either comes first.
      const enemyAhead = s.nextEnemy < enemyCount;
      const stop = enemyAhead ? enemyPosition(s.floor, s.nextEnemy, b) : floorLength(s.floor, b);
      const chestAt = chestPosition(s.floor, b);
      const chestAhead = s.chest && s.distance <= chestAt && chestAt < stop;
      const target = chestAhead ? chestAt : stop;
      const needed = Math.max(0, Math.ceil((target - s.distance) / hero.walk - 1e-9));
      const ahead = chestAhead ? CHEST : enemyAhead ? enemyTypeId(s.floor, s.nextEnemy, b) : null;
      // A place found before arriving splits the walk: the rest goes at the new Speed.
      const canFind = nextPlace(s.logbook, biomeAt(s.floor, b).id, b) !== null;
      if (canFind && needed > 0 && s.logbook.findIn === null) s = drawFindIn(s, b);
      const findIn = s.logbook.findIn;
      if (canFind && findIn !== null && findIn < needed && findIn <= left) {
        record?.push({ kind: 'walk', floor: s.floor, steps: findIn, enemyAhead: ahead, stepsLeft: needed - findIn });
        s = { ...s, distance: s.distance + findIn * hero.walk };
        left -= findIn;
        findPlace(findIn);
        continue;
      }
      const walked = Math.min(needed, left);
      if (walked > 0) {
        record?.push({ kind: 'walk', floor: s.floor, steps: walked, enemyAhead: ahead, stepsLeft: needed - walked });
      }
      if (needed > left) {
        s = { ...s, distance: s.distance + left * hero.walk };
        findPlace(left);
        left = 0;
        break;
      }
      left -= needed;
      findPlace(needed);
      if (chestAhead) {
        // At the chest; the next step (if any is left) opens it.
        s = { ...s, distance: target };
        if (left === 0) break;
        left -= 1;
        const gold = Math.max(1, Math.round(hero.gold * b.gear.chestGold * floorEnemyGold(s.floor, b) * (1 + b.permanentBonus.greed * perm.greed)));
        goldEarned += gold;
        chestsOpened += 1;
        s = { ...s, chest: false, gold: s.gold + gold };
        const loot = rollLoot(s, { ...b.gear.chestLoot, chance: 1 }, b);
        s = loot.state;
        record?.push({ kind: 'chest', floor: s.floor, gold });
        if (loot.item) find(loot.item);
        gather(chestComponents(s.floor, b));
      } else if (enemyAhead) {
        s = { ...s, distance: target, enemyHp: enemyMaxHp(s.floor, s.nextEnemy, b), fightTicks: 0 };
      } else {
        const floor = s.floor + 1;
        floorsCleared += 1;
        deepest = Math.max(deepest, floor);
        record?.push({ kind: 'stairs', toFloor: floor });
        if (floor > s.deepestFloor) {
          deeperAt = steps - later - left;
          newFloors += 1;
          if (floor >= b.hometown.floor) townAt ??= deeperAt;
        }
        s = startFloor({ ...s, deepestFloor: Math.max(s.deepestFloor, floor) }, floor, b);
      }
    }
    s = { ...s, hometown: wearOff(s.hometown, span) };
  }

  const stones = earnHomestones(s.hometown, townAt === null ? 0 : steps - townAt, newFloors, b);
  const state: GameState = {
    ...s,
    hometown: stones.town,
    totalSteps: start.totalSteps + steps,
    stepsSinceDeeper: deeperAt === null ? start.stepsSinceDeeper + steps : steps - deeperAt,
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
      chestsOpened,
      itemsSold,
      saleGold,
      componentsGained,
      setsCompleted,
      logbookWritten,
      homestonesEarned: stones.earned,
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
 * Roll a loot table: with its chance (no draw at 1), an item of the floor's
 * tier whose kind and rarity are drawn from the table. Three draws when it
 * drops (chance, kind, rarity), one when not.
 */
function rollLoot(start: GameState, table: LootTable, b: Balance): { state: GameState; item: string | null } {
  if (table.chance <= 0) return { state: start, item: null };
  let rng = start.rng;
  if (table.chance < 1) {
    const roll = nextRandom(rng);
    rng = roll.state;
    if (roll.value >= table.chance) return { state: { ...start, rng }, item: null };
  }
  const kind = nextRandom(rng);
  const rarity = nextRandom(kind.state);
  return { state: { ...start, rng: rarity.state }, item: lootItem(table, start.floor, kind.value, rarity.value, b) };
}

/**
 * Roll an enemy type's component drop: with its chance (no draw at 0 or 1),
 * perTier × the floor's tier of its component. One draw when 0 < chance < 1.
 */
function rollComponents(start: GameState, table: LootTable, b: Balance): { state: GameState; got: Record<string, number> } {
  const drop = table.component;
  if (!drop || drop.chance <= 0) return { state: start, got: {} };
  let state = start;
  if (drop.chance < 1) {
    const roll = nextRandom(start.rng);
    state = { ...start, rng: roll.state };
    if (roll.value >= drop.chance) return { state, got: {} };
  }
  const n = Math.max(0, Math.round(drop.perTier * floorTier(start.floor, b)));
  return { state, got: n > 0 ? { [drop.component]: n } : {} };
}

/** A chest's components on `floor`: chestComponentsPerTier × the tier of every kind. */
export function chestComponents(floor: number, b: Balance = DEFAULT_BALANCE): Record<string, number> {
  const n = Math.max(0, Math.round(b.gear.chestComponentsPerTier * floorTier(floor, b)));
  if (n === 0) return {};
  return Object.fromEntries(Object.keys(b.gear.components).map((k) => [k, n]));
}
