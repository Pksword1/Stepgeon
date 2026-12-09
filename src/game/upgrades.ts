import { bootsCost } from './balance';
import type { GameState } from './types';

export function nextBootsCost(state: GameState): number {
  return bootsCost(state.upgrades.boots);
}

export function canBuyBoots(state: GameState): boolean {
  return state.gold >= nextBootsCost(state);
}

/** Buy one level of Boots of Striding. Returns the same state if unaffordable. */
export function buyBoots(state: GameState): GameState {
  if (!canBuyBoots(state)) return state;
  return {
    ...state,
    gold: state.gold - nextBootsCost(state),
    upgrades: { ...state.upgrades, boots: state.upgrades.boots + 1 },
  };
}
