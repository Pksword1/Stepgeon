/**
 * Crafting: components (Hide, Scrap, Tusk) that beaten enemies and chests
 * drop are turned into items. Recipes cost components only, grow with the
 * tier, and cost more for a rarer item. Crafted items are the same fixed-stat
 * items that drop; nothing is rolled.
 */
import { logItem } from './logbook';
import { DEFAULT_BALANCE, type Balance } from './balance';
import { capBag, floorTier, getItem, itemId, ownedItems, rarityOf, type Item, type Rarity } from './gear';
import type { Components, GameState } from './types';

/** The components an item costs to craft (by component id), or null if its kind has no recipe. */
export function recipeCost(kind: string, tier: number, rarity: Rarity, b: Balance = DEFAULT_BALANCE): Components | null {
  const base = b.gear.recipes[kind];
  if (!base) return null;
  const scale = b.gear.recipeGrowth ** (Math.max(1, tier) - 1) * rarityOf(rarity, b).craftCost;
  return Object.fromEntries(Object.entries(base).map(([c, n]) => [c, Math.ceil(n * scale - 1e-9)]));
}

/** The tier the hero can craft: the tier of the run's deepest floor. */
export const craftTier = (state: GameState, b: Balance = DEFAULT_BALANCE) => floorTier(state.deepestFloor, b);

const hasAll = (have: Components, cost: Components) => Object.entries(cost).every(([c, n]) => (have[c] ?? 0) >= n);

/** Why an item can't be crafted right now, or null if it can. */
export type CraftBlock = 'unknown' | 'tier' | 'owned' | 'short';

export function craftBlock(state: GameState, id: string, b: Balance = DEFAULT_BALANCE): CraftBlock | null {
  const item = getItem(id, b);
  const cost = item ? recipeCost(item.kind, item.tier, item.rarity, b) : null;
  if (!item || !cost) return 'unknown';
  if (item.tier !== craftTier(state, b)) return 'tier';
  if (ownedItems(state).includes(id)) return 'owned';
  if (!hasAll(state.components, cost)) return 'short';
  return null;
}

export const canCraft = (state: GameState, id: string, b: Balance = DEFAULT_BALANCE) => craftBlock(state, id, b) === null;

/**
 * Craft an item: spend its components and put it on; the worn item goes to the
 * bag (the bag cap applies, selling the weakest). Same state if it can't be crafted.
 */
export function craft(state: GameState, id: string, b: Balance = DEFAULT_BALANCE): GameState {
  if (!canCraft(state, id, b)) return state;
  const item = getItem(id, b) as Item;
  const cost = recipeCost(item.kind, item.tier, item.rarity, b) as Components;
  const components = { ...state.components };
  for (const [c, n] of Object.entries(cost)) components[c] = (components[c] ?? 0) - n;
  const worn = state.equipment[item.slot];
  const next: GameState = {
    ...state,
    components,
    equipment: { ...state.equipment, [item.slot]: id },
    bag: worn === null ? state.bag : [...state.bag, worn],
  };
  return capBag(logItem(next, id, b), b).state;
}

/** One recipe on the Craft list. */
export interface Recipe {
  id: string;
  item: Item;
  cost: Components;
  block: CraftBlock | null;
}

/** The recipes the hero can see: every kind at the craft tier, in the chosen rarity. */
export function recipes(state: GameState, rarity: Rarity, b: Balance = DEFAULT_BALANCE): Recipe[] {
  const tier = craftTier(state, b);
  return Object.keys(b.gear.kinds).flatMap((kind) => {
    const id = itemId(kind, tier, rarity);
    const item = getItem(id, b);
    const cost = recipeCost(kind, tier, rarity, b);
    return item && cost ? [{ id, item, cost, block: craftBlock(state, id, b) }] : [];
  });
}

/** "6 Hide, 4 Scrap, 2 Tusk" in balance order, leaving out zeros; "" for none. */
export function componentList(c: Components, b: Balance = DEFAULT_BALANCE): string {
  return Object.entries(b.gear.components)
    .filter(([k]) => (c[k] ?? 0) > 0)
    .map(([k, kind]) => `${(c[k] ?? 0).toLocaleString()} ${kind.name}`)
    .join(', ');
}

/** "Gathered 6 Hide, 4 Scrap, 2 Tusk", or null when nothing was gathered. */
export function gatheredLine(c: Components, b: Balance = DEFAULT_BALANCE): string | null {
  const list = componentList(c, b);
  return list ? `Gathered ${list}` : null;
}

