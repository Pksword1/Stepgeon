import { DEFAULT_BALANCE, heroMaxHp, upgradeCost, type Balance, type StatKey } from './balance';
import type { GameState } from './types';

export const STAT_KEYS: readonly StatKey[] = ['attack', 'hp', 'speed'];

export function nextUpgradeCost(state: GameState, stat: StatKey, b: Balance = DEFAULT_BALANCE): number {
  return upgradeCost(state.upgrades[stat], b);
}

export function canBuyUpgrade(state: GameState, stat: StatKey, b: Balance = DEFAULT_BALANCE): boolean {
  return state.gold >= nextUpgradeCost(state, stat, b);
}

/**
 * Buy one gold upgrade level. Returns the same state if unaffordable.
 * An HP upgrade also raises current HP by the same amount as max HP; there is
 * no other healing, so otherwise it would do nothing until the next blackout.
 */
export function buyUpgrade(state: GameState, stat: StatKey, b: Balance = DEFAULT_BALANCE): GameState {
  if (!canBuyUpgrade(state, stat, b)) return state;
  const upgrades = { ...state.upgrades, [stat]: state.upgrades[stat] + 1 };
  const perm = state.prestige.upgrades;
  const hpGain = heroMaxHp(upgrades, perm, b) - heroMaxHp(state.upgrades, perm, b);
  return {
    ...state,
    gold: state.gold - nextUpgradeCost(state, stat, b),
    upgrades,
    hp: state.hp + hpGain,
  };
}
