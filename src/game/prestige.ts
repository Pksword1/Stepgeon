import {
  DEFAULT_BALANCE,
  heroMaxHp,
  permanentCost,
  prestigePointsFor,
  type Balance,
  type PermanentKey,
} from './balance';
import { startFloor } from './delve';
import { noComponents, noEquipment } from './gear';
import type { GameState } from './types';

export const PERMANENT_KEYS: readonly PermanentKey[] = ['might', 'vigor', 'stride', 'greed', 'legacy'];

export function canPrestige(state: GameState, b: Balance = DEFAULT_BALANCE): boolean {
  return state.deepestFloor >= b.prestigeUnlockFloor;
}

/** Points a prestige would pay right now. */
export function pendingPrestigePoints(state: GameState, b: Balance = DEFAULT_BALANCE): number {
  return prestigePointsFor(state.deepestFloor, b);
}

/**
 * Return to the surface: gold, gold upgrades and position reset; prestige
 * points are paid for the deepest floor reached, gear and components are lost, and the While-you-walked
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
    equipment: noEquipment(),
    bag: [],
    components: noComponents(b),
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

/** Spend prestige points on a permanent upgrade. Returns the same state if unaffordable. */
export function buyPermanent(state: GameState, key: PermanentKey, b: Balance = DEFAULT_BALANCE): GameState {
  if (!canBuyPermanent(state, key, b)) return state;
  const upgrades = { ...state.prestige.upgrades, [key]: state.prestige.upgrades[key] + 1 };
  const hpGain = heroMaxHp(state.upgrades, upgrades, b) - heroMaxHp(state.upgrades, state.prestige.upgrades, b);
  return {
    ...state,
    hp: state.hp + hpGain,
    prestige: {
      ...state.prestige,
      points: state.prestige.points - nextPermanentCost(state, key, b),
      upgrades,
    },
  };
}
