import {
  DEFAULT_BALANCE,
  heroMaxHp,
  permanentCost,
  prestigePointsFor,
  type Balance,
  type PermanentKey,
} from './balance';
import { startFloor } from './delve';
import { gainItem, getItem, noComponents, noEquipment, type Equipment } from './gear';
import type { Components, GameState } from './types';

export const PERMANENT_KEYS: readonly PermanentKey[] = ['might', 'vigor', 'stride', 'greed', 'legacy', 'headStart'];

/** The worn gear and components a fresh run starts with at a Head Start level. */
export function headStartKit(level: number, b: Balance = DEFAULT_BALANCE): { equipment: Equipment; components: Components } {
  const equipment = noEquipment();
  const components = noComponents(b);
  for (const l of b.headStart.levels.slice(0, level)) {
    for (const id of l.items ?? []) {
      const item = getItem(id, b);
      if (item) equipment[item.slot] = id;
    }
    for (const [c, n] of Object.entries(l.components ?? {})) components[c] = (components[c] ?? 0) + n;
  }
  return { equipment, components };
}

/** Head Start has no more levels to buy. */
export const headStartMaxed = (state: GameState, b: Balance = DEFAULT_BALANCE) =>
  state.prestige.upgrades.headStart >= b.headStart.levels.length;

/** "Wooden Sword, Wooden armor set" for a level (empty at 0), and the next level's name or null when maxed. */
export function headStartNames(level: number, b: Balance = DEFAULT_BALANCE): { kit: string; next: string | null } {
  return {
    kit: b.headStart.levels.slice(0, level).map((l) => l.name).join(', '),
    next: b.headStart.levels[level]?.name ?? null,
  };
}

export function canPrestige(state: GameState, b: Balance = DEFAULT_BALANCE): boolean {
  return state.deepestFloor >= b.prestigeUnlockFloor;
}

/** Points a prestige would pay right now. */
export function pendingPrestigePoints(state: GameState, b: Balance = DEFAULT_BALANCE): number {
  return prestigePointsFor(state.deepestFloor, b);
}

/**
 * Return to the surface: gold, gold upgrades and position reset; prestige
 * points are paid for the deepest floor reached, gear and components reset to the Head Start kit, and the While-you-walked
 * card is cleared. Floor 1 may have a chest. Returns the same state if prestige isn't unlocked yet.
 */
export function prestige(state: GameState, b: Balance = DEFAULT_BALANCE): GameState {
  if (!canPrestige(state, b)) return state;
  const upgrades = { attack: 0, hp: 0, speed: 0 };
  const atStart = startFloor(state, 1, b);
  return {
    ...atStart,
    gold: 0,
    deepestFloor: 1,
    upgrades,
    ...headStartKit(state.prestige.upgrades.headStart, b),
    bag: [],
    hp: heroMaxHp(upgrades, state.prestige.upgrades, b),
    walkReport: null,
    prestige: {
      ...state.prestige,
      points: state.prestige.points + pendingPrestigePoints(state, b),
      count: state.prestige.count + 1,
    },
  };
}

export function nextPermanentCost(state: GameState, key: PermanentKey, b: Balance = DEFAULT_BALANCE): number {
  return permanentCost(key, state.prestige.upgrades[key], b);
}

export function canBuyPermanent(state: GameState, key: PermanentKey, b: Balance = DEFAULT_BALANCE): boolean {
  return state.prestige.points >= nextPermanentCost(state, key, b);
}

/**
 * Spend prestige points on a permanent upgrade. A Head Start level also hands out its kit at once.
 * Returns the same state if unaffordable or maxed.
 */
export function buyPermanent(state: GameState, key: PermanentKey, b: Balance = DEFAULT_BALANCE): GameState {
  if (!canBuyPermanent(state, key, b)) return state;
  const upgrades = { ...state.prestige.upgrades, [key]: state.prestige.upgrades[key] + 1 };
  const hpGain = heroMaxHp(state.upgrades, upgrades, b) - heroMaxHp(state.upgrades, state.prestige.upgrades, b);
  const paid = key === 'headStart' ? payOutHeadStart(state, state.prestige.upgrades.headStart, b) : state;
  return {
    ...paid,
    hp: state.hp + hpGain,
    prestige: {
      ...state.prestige,
      points: state.prestige.points - nextPermanentCost(state, key, b),
      upgrades,
    },
  };
}

/**
 * Hand out one Head Start level's kit now (index = the level being bought, from 0):
 * its items are found like drops (auto-equip, duplicates sold, bag cap) and its components added.
 */
function payOutHeadStart(state: GameState, index: number, b: Balance): GameState {
  const level = b.headStart.levels[index];
  if (!level) return state;
  let s = state;
  for (const id of level.items ?? []) s = gainItem(s, id, b).state;
  const components = { ...s.components };
  for (const [c, n] of Object.entries(level.components ?? {})) components[c] = (components[c] ?? 0) + n;
  return { ...s, components };
}
