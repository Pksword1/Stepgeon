/**
 * Gear: four slots (weapon, head, body, feet), filled by items that beaten
 * enemies sometimes drop. Items have fixed stats, never rolled: an item is a
 * kind (Sword, Maul, Helm, Mail, Boots) in a material tier, saved as an id like
 * "maul:3", and its stats come from the gear numbers in the balance. What
 * drops is luck: whether a beaten enemy drops anything, and which item of the
 * floor's pool it is.
 */
import { DEFAULT_BALANCE, type Balance } from './balance';
import type { GameState } from './types';

export type Slot = 'weapon' | 'head' | 'body' | 'feet';
export const SLOTS: readonly Slot[] = ['weapon', 'head', 'body', 'feet'];

/** What is worn: the id of the item in each slot, or null for an empty slot. */
export type Equipment = Record<Slot, string | null>;

export const noEquipment = (): Equipment => ({
  weapon: null,
  head: null,
  body: null,
  feet: null,
});

/** One kind of item. Attack and armor are tier 1's and grow with the tier; dodge and crit grow per tier. */
export interface ItemKind {
  /** Name after the material, e.g. "Maul" → "Iron Maul". */
  name: string;
  slot: Slot;
  /** Added to the hero's base Attack before upgrades multiply it (weapons). */
  attack: number;
  /** Ticks between the hero's swings (weapons; 0 for armor). */
  swing: number;
  armor: number;
  dodge: number;
  dodgePerTier: number;
  crit: number;
  critPerTier: number;
}

export interface GearBalance {
  /** Every kind of item, by id. Each tier has one item of every kind. */
  kinds: Readonly<Record<string, ItemKind>>;
  /** Material names by tier; past the list: last name +n. */
  materials: readonly string[];
  /** Floors per tier: floors 1-4 drop tier 1, floors 5-8 tier 2, … */
  floorsPerTier: number;
  /** Attack and armor grow by this much per floor, so ×growth^floorsPerTier per tier. */
  growth: number;
  /** Chance that a beaten enemy drops an item from its floor's pool. */
  dropChance: number;
  /** Chance caps: gear never makes the hero dodge or crit more often than this. */
  dodgeCap: number;
  critCap: number;
  /** A crit deals this many times the swing's damage. */
  critMultiplier: number;
}

export interface Item {
  id: string;
  kind: string;
  tier: number;
  slot: Slot;
  name: string;
  /** Added to base Attack (weapons). */
  attack: number;
  /** Ticks between swings (weapons; 0 for armor). */
  swing: number;
  armor: number;
  dodge: number;
  crit: number;
}

/** A chance rounded to a tenth of a percent, so 0.05 + 0.01 reads 0.06. */
const chance = (x: number) => Math.round(x * 1000) / 1000;

export const itemId = (kind: string, tier: number) => `${kind}:${tier}`;

/** The item an id stands for, or null for an unknown kind or a bad tier. */
export function getItem(id: string, b: Balance = DEFAULT_BALANCE): Item | null {
  const g = b.gear;
  const m = /^([a-z]+):([1-9]\d{0,3})$/.exec(id);
  if (!m || !Object.prototype.hasOwnProperty.call(g.kinds, m[1])) return null;
  const kind = g.kinds[m[1]];
  const tier = Number(m[2]);
  const last = g.materials.length - 1;
  const material = tier - 1 <= last ? g.materials[tier - 1] : `${g.materials[last]} +${tier - 1 - last}`;
  const scale = g.growth ** (g.floorsPerTier * (tier - 1));
  return {
    id,
    kind: m[1],
    tier,
    slot: kind.slot,
    name: `${material} ${kind.name}`,
    attack: kind.attack > 0 ? Math.max(1, Math.round(kind.attack * scale)) : 0,
    swing: kind.swing,
    armor: Math.round(kind.armor * scale),
    dodge: chance(kind.dodge + kind.dodgePerTier * (tier - 1)),
    crit: chance(kind.crit + kind.critPerTier * (tier - 1)),
  };
}

/** The tier that enemies on `floor` drop. */
export function floorTier(floor: number, b: Balance = DEFAULT_BALANCE): number {
  return Math.floor((Math.max(1, floor) - 1) / Math.max(1, b.gear.floorsPerTier)) + 1;
}

/** Every item enemies on `floor` can drop: one of each kind in the floor's tier. */
export function floorPool(floor: number, b: Balance = DEFAULT_BALANCE): string[] {
  const tier = floorTier(floor, b);
  return Object.keys(b.gear.kinds).map((k) => itemId(k, tier));
}

/** Ids the hero already has, worn or in the bag. */
export const ownedItems = (s: Pick<GameState, 'equipment' | 'bag'>): string[] => [
  ...SLOTS.map((slot) => s.equipment[slot]).filter((id): id is string => id !== null),
  ...s.bag,
];

/** The item worn in `slot`, or null if empty or the id doesn't fit the slot (corrupt save). */
export function wornItem(eq: Equipment, slot: Slot, b: Balance = DEFAULT_BALANCE): Item | null {
  const id = eq[slot];
  const item = id === null ? null : getItem(id, b);
  return item && item.slot === slot ? item : null;
}

/** Everything the worn gear adds up to. */
export interface GearStats {
  attack: number;
  /** Ticks between the hero's swings: the weapon's, or bare hands. */
  swing: number;
  armor: number;
  dodge: number;
  crit: number;
}

export function gearStats(eq: Equipment, b: Balance = DEFAULT_BALANCE): GearStats {
  let attack = 0;
  let swing = b.heroSwing;
  let armor = 0;
  let dodge = 0;
  let crit = 0;
  for (const slot of SLOTS) {
    const item = wornItem(eq, slot, b);
    if (!item) continue;
    attack += item.attack;
    if (slot === 'weapon') swing = item.swing;
    armor += item.armor;
    dodge += item.dodge;
    crit += item.crit;
  }
  return {
    attack,
    swing: Math.max(1, Math.round(swing)),
    armor,
    dodge: Math.min(b.gear.dodgeCap, dodge),
    crit: Math.min(b.gear.critCap, crit),
  };
}

/**
 * A dropped item goes on if its slot is empty or it is a higher tier than the
 * worn one (the worn one goes to the bag); otherwise it goes to the bag. With
 * the auto-equip setting off, every drop goes to the bag.
 */
export function takeItem(s: GameState, id: string, b: Balance = DEFAULT_BALANCE): GameState {
  const item = getItem(id, b);
  if (!item) return s;
  const worn = wornItem(s.equipment, item.slot, b);
  if (!s.settings.autoEquip || (worn && worn.tier >= item.tier)) return { ...s, bag: [...s.bag, id] };
  return {
    ...s,
    equipment: { ...s.equipment, [item.slot]: id },
    bag: worn ? [...s.bag, worn.id] : s.bag,
  };
}

/**
 * Wear an item from the bag; whatever was in that slot goes to the bag.
 * Returns the same state if the item isn't in the bag.
 */
/** Turn auto-equip of better drops on or off. */
export function setAutoEquip(state: GameState, on: boolean): GameState {
  return { ...state, settings: { ...state.settings, autoEquip: on } };
}

export function wearItem(state: GameState, id: string, b: Balance = DEFAULT_BALANCE): GameState {
  const at = state.bag.indexOf(id);
  const item = at === -1 ? null : getItem(id, b);
  if (!item) return state;
  const worn = state.equipment[item.slot];
  const bag = state.bag.filter((_, i) => i !== at);
  return {
    ...state,
    equipment: { ...state.equipment, [item.slot]: id },
    bag: worn === null ? bag : [...bag, worn],
  };
}

const pct = (x: number) => `${Math.round(x * 100)}%`;
const every = (n: number) =>
  n === 1 ? 'every step' : n === 2 ? 'every 2nd step' : n === 3 ? 'every 3rd step' : `every ${n}th step`;

/** "+10 Attack · every 3rd step · 15% crit", "1 armor · 5% dodge". */
export function describeItem(item: Item): string {
  const parts: string[] = [];
  if (item.slot === 'weapon') parts.push(`+${item.attack} Attack`, every(item.swing));
  if (item.armor > 0) parts.push(`${item.armor} armor`);
  if (item.dodge > 0) parts.push(`${pct(item.dodge)} dodge`);
  if (item.crit > 0) parts.push(`${pct(item.crit)} crit`);
  return parts.join(' · ');
}

/** "Found Iron Helm, Copper Boots, Bronze Sword +2 more", or null when nothing was found. */
export function foundLine(ids: readonly string[], b: Balance = DEFAULT_BALANCE, show = 3): string | null {
  const names = ids.map((id) => getItem(id, b)?.name).filter((n): n is string => n !== undefined);
  if (names.length === 0) return null;
  const more = names.length - show;
  return `Found ${names.slice(0, show).join(', ')}${more > 0 ? ` +${more} more` : ''}`;
}
