/**
 * Gear: four slots (weapon, head, body, feet), filled by items that beaten
 * enemies sometimes drop. Items have fixed stats, never rolled: an item is a
 * kind (Sword, Maul, Helm, Mail, Boots) in a material tier, saved as an id like
 * "maul:3" (Common) or "maul:3:rare", and its stats come from the gear numbers
 * in the balance. What drops is luck: whether a beaten enemy drops anything,
 * and its kind and rarity, from the enemy type's loot table. Duplicates and
 * overflow from a full bag are sold for gold.
 */
import { logItem } from './logbook';
import { DEFAULT_BALANCE, type Balance } from './balance';
import type { GameState } from './types';

export type Slot = 'weapon' | 'head' | 'body' | 'feet';
export const SLOTS: readonly Slot[] = ['weapon', 'head', 'body', 'feet'];

/** What is worn: the id of the item in each slot, or null for an empty slot. */
export type Equipment = Record<Slot, string | null>;

/** No components: 0 of every kind in the balance. */
export const noComponents = (b: Balance = DEFAULT_BALANCE): Record<string, number> =>
  Object.fromEntries(Object.keys(b.gear.components).map((k) => [k, 0]));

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

export type Rarity = 'common' | 'rare' | 'epic';
export const RARITIES: readonly Rarity[] = ['common', 'rare', 'epic'];

/** What a rarity does to an item: its name word, attack/armor multiplier, points added to its dodge/crit, sale value multiplier. */
export interface RarityBalance {
  name: string;
  power: number;
  chancePoints: number;
  value: number;
  /** A crafting recipe costs this many times the Common one. */
  craftCost: number;
}

/** A crafting component: what an enemy type drops besides items. */
export interface ComponentKind {
  name: string;
}

/** An enemy type's component drop: which component, the chance, and how many per floor tier. */
export interface ComponentDrop {
  component: string;
  chance: number;
  perTier: number;
}

/** Who drops what: the chance to drop, weights over item kinds, and the odds of a Rare or Epic item. */
export interface LootTable {
  chance: number;
  /** Relative weights by item kind id; kinds left out never drop. Empty = every kind evenly. */
  kinds: Readonly<Record<string, number>>;
  rare: number;
  epic: number;
  /** The component this type drops (rolled separately from the item), if any. */
  component?: ComponentDrop;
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
  /** Drop chance of an enemy type with no loot table of its own (any kind evenly, always Common). */
  dropChance: number;
  /** Loot tables by enemy type id. */
  loot: Readonly<Record<string, LootTable>>;
  /** Rare and Epic (Common is the plain item). */
  rarities: Readonly<Record<Exclude<Rarity, 'common'>, RarityBalance>>;
  /** Chance that a floor has a chest each time the hero starts it, and where it stands (fraction of the floor). */
  chestChance: number;
  chestPosition: number;
  /** A chest's gold: this many times the floor's base enemy gold (Greed applies). */
  chestGold: number;
  /** A chest's item: `chance` is ignored, a chest always holds one. */
  chestLoot: LootTable;
  /** Sale value: valueBase × base enemy gold on the tier's first floor × the rarity's value. */
  valueBase: number;
  /** Crafting components by id (Hide, Scrap, Tusk). */
  components: Readonly<Record<string, ComponentKind>>;
  /** Components a chest holds: this many of each kind per floor tier. */
  chestComponentsPerTier: number;
  /** Common tier-1 recipe by item kind: components by id. */
  recipes: Readonly<Record<string, Readonly<Record<string, number>>>>;
  /** A recipe of tier t costs the tier-1 recipe × recipeGrowth^(t-1) (rounded up). */
  recipeGrowth: number;
  /** Most items the bag holds; past it the weakest is sold. */
  bagCap: number;
  /** Chance caps: gear never makes the hero dodge or crit more often than this. */
  dodgeCap: number;
  critCap: number;
  /** A crit deals this many times the swing's damage. */
  critMultiplier: number;
  /** Armor sets: the Helm, Mail and Boots of one material. */
  sets: SetBalance;
}

export type SetTheme = 'guard' | 'swift' | 'keen';

/** A set theme's bonus with 2 pieces worn and with all 3 (the 3-piece one replaces the 2-piece one). */
export interface SetBonusBalance {
  name: string;
  two: number;
  three: number;
}

export interface SetBalance {
  /** Themes in tier order: tier 1 gets the first, and the cycle repeats. */
  cycle: readonly SetTheme[];
  /**
   * Guard: a share of the armor from gear (rounded up, at least +1); Swift: a
   * share of Speed; Keen: points added to dodge and to crit (before the caps).
   */
  themes: Readonly<Record<SetTheme, SetBonusBalance>>;
}

export interface Item {
  id: string;
  kind: string;
  tier: number;
  rarity: Rarity;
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

/** "maul:3" for a Common item, "maul:3:rare" otherwise. */
export const itemId = (kind: string, tier: number, rarity: Rarity = 'common') =>
  rarity === 'common' ? `${kind}:${tier}` : `${kind}:${tier}:${rarity}`;

const NO_RARITY: RarityBalance = { name: '', power: 1, chancePoints: 0, value: 1, craftCost: 1 };
export const rarityOf = (r: Rarity, b: Balance) => (r === 'common' ? NO_RARITY : b.gear.rarities[r]);

/** The item an id stands for, or null for an unknown kind, a bad tier or rarity. */
export function getItem(id: string, b: Balance = DEFAULT_BALANCE): Item | null {
  const g = b.gear;
  const m = /^([a-z]+):([1-9]\d{0,3})(?::(rare|epic))?$/.exec(id);
  if (!m || !Object.prototype.hasOwnProperty.call(g.kinds, m[1])) return null;
  const kind = g.kinds[m[1]];
  const tier = Number(m[2]);
  const rarity = (m[3] ?? 'common') as Rarity;
  const r = rarityOf(rarity, b);
  const material = materialName(tier, b);
  const scale = g.growth ** (g.floorsPerTier * (tier - 1)) * r.power;
  // Rarity adds points to the chances the kind already has; a kind with
  // neither (Mail) gets them as dodge, so its rarity shows even where its
  // low-tier armor rounds to the same number.
  const plain = kind.dodge <= 0 && kind.crit <= 0;
  const dodge = kind.dodge > 0 || plain ? kind.dodge + r.chancePoints : 0;
  const crit = kind.crit > 0 ? kind.crit + r.chancePoints : 0;
  return {
    id,
    kind: m[1],
    tier,
    rarity,
    slot: kind.slot,
    name: `${r.name ? `${r.name} ` : ''}${material} ${kind.name}`,
    attack: kind.attack > 0 ? Math.max(1, Math.round(kind.attack * scale)) : 0,
    swing: kind.swing,
    armor: Math.round(kind.armor * scale),
    dodge: chance(dodge + kind.dodgePerTier * (tier - 1)),
    crit: chance(crit + kind.critPerTier * (tier - 1)),
  };
}

/** Better = higher tier, then rarer. Positive when `a` beats `b`. */
export const compareItems = (a: Item, b: Item) => a.tier - b.tier || RARITIES.indexOf(a.rarity) - RARITIES.indexOf(b.rarity);

/**
 * How good an item is in its slot, for auto-equip: a weapon's average damage
 * per step (base Attack plus its own, over its swing interval, with crits);
 * armor's armor first, then dodge plus crit. Upgrades multiply every weapon
 * the same, so base Attack is enough to rank them.
 */
export function itemScore(item: Item, b: Balance = DEFAULT_BALANCE): [number, number] {
  if (item.slot === 'weapon') {
    const perStep = ((b.heroAttack + item.attack) / Math.max(1, item.swing)) * (1 + item.crit * (b.gear.critMultiplier - 1));
    return [perStep, 0];
  }
  return [item.armor, item.dodge + item.crit];
}

/**
 * Auto-equip's test: a weapon beats the worn one by tier, then rarity; armor
 * by stats (outclasses). Weapons stay on tier because putting a same-tier
 * Maul on by itself made the hero strong enough to push the dead-step share
 * to 40% and halve what skipping Attack costs (iteration 5 sweep).
 */
export const beats = (a: Item, worn: Item, b: Balance = DEFAULT_BALANCE) =>
  a.slot === 'weapon' ? compareItems(a, worn) > 0 : outclasses(a, worn, b);

/** True when `a` has better stats than `worn` (same slot), by itemScore. Ties are not better. */
export function outclasses(a: Item, worn: Item, b: Balance = DEFAULT_BALANCE): boolean {
  const [a1, a2] = itemScore(a, b);
  const [w1, w2] = itemScore(worn, b);
  const eps = 1e-9;
  return a1 > w1 + eps || (Math.abs(a1 - w1) <= eps && a2 > w2 + eps);
}

/** Gold an item sells for. */
export function itemValue(item: Item, b: Balance = DEFAULT_BALANCE): number {
  const firstFloor = (item.tier - 1) * b.gear.floorsPerTier + 1;
  const base = b.enemyBaseGold * b.enemyGoldGrowth ** (firstFloor - 1);
  return Math.max(1, Math.round(b.gear.valueBase * base * rarityOf(item.rarity, b).value));
}

/** The loot table of an enemy type (or the plain default for a type with none). */
export function lootTable(enemyType: string, b: Balance = DEFAULT_BALANCE): LootTable {
  return b.gear.loot[enemyType] ?? { chance: b.gear.dropChance, kinds: {}, rare: 0, epic: 0 };
}

/**
 * The item a loot table gives for two random numbers in [0, 1): `kindRoll`
 * picks the kind by weight, `rarityRoll` the rarity (below epic = Epic, below
 * epic + rare = Rare). The tier is the floor's.
 */
export function lootItem(table: LootTable, floor: number, kindRoll: number, rarityRoll: number, b: Balance = DEFAULT_BALANCE): string {
  const all = Object.keys(b.gear.kinds);
  const weighted = Object.keys(table.kinds).length === 0 ? all.map((k) => [k, 1] as const) : all.map((k) => [k, table.kinds[k] ?? 0] as const);
  const total = weighted.reduce((sum, [, w]) => sum + Math.max(0, w), 0);
  let x = kindRoll * total;
  let kind = weighted.find(([, w]) => w > 0)?.[0] ?? all[0];
  for (const [k, w] of weighted) {
    if (w <= 0) continue;
    kind = k;
    if (x < w) break;
    x -= w;
  }
  const rarity: Rarity = rarityRoll < table.epic ? 'epic' : rarityRoll < table.epic + table.rare ? 'rare' : 'common';
  return itemId(kind, floorTier(floor, b), rarity);
}

/** The tier that enemies on `floor` drop. */
export function floorTier(floor: number, b: Balance = DEFAULT_BALANCE): number {
  return Math.floor((Math.max(1, floor) - 1) / Math.max(1, b.gear.floorsPerTier)) + 1;
}

/** The Common items of the floor's tier: one of each kind. */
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

/** Everything the worn gear adds up to, set bonus included. */
export interface GearStats {
  attack: number;
  /** Ticks between the hero's swings: the weapon's, or bare hands. */
  swing: number;
  armor: number;
  dodge: number;
  crit: number;
  /** Speed multiplier (a Swift set's bonus; 1 without one). */
  speed: number;
}

/** The armor slots that make up a set. */
export const SET_SLOTS: readonly Slot[] = ['head', 'body', 'feet'];

/** The theme of a material tier's set: the cycle, starting at tier 1. */
export function setTheme(tier: number, b: Balance = DEFAULT_BALANCE): SetTheme {
  const cycle = b.gear.sets.cycle;
  return cycle[(Math.max(1, tier) - 1) % cycle.length];
}

/** A tier's material name: Wooden … Dragon, then Dragon +1, Dragon +2 … */
export function materialName(tier: number, b: Balance = DEFAULT_BALANCE): string {
  const m = b.gear.materials;
  const last = m.length - 1;
  return tier - 1 <= last ? m[tier - 1] : `${m[last]} +${tier - 1 - last}`;
}

/** The set the hero wears: the material tier with the most armor pieces worn (2+), or null. */
export interface WornSet {
  tier: number;
  pieces: number;
  theme: SetTheme;
}

export function wornSet(eq: Equipment, b: Balance = DEFAULT_BALANCE): WornSet | null {
  const counts = new Map<number, number>();
  for (const slot of SET_SLOTS) {
    const item = wornItem(eq, slot, b);
    if (item) counts.set(item.tier, (counts.get(item.tier) ?? 0) + 1);
  }
  let best: WornSet | null = null;
  for (const [tier, pieces] of counts) {
    if (pieces >= 2 && (!best || pieces > best.pieces)) best = { tier, pieces, theme: setTheme(tier, b) };
  }
  return best;
}

/** The bonus a set theme gives with `pieces` worn (0 below 2). */
export function setBonus(theme: SetTheme, pieces: number, b: Balance = DEFAULT_BALANCE): number {
  const t = b.gear.sets.themes[theme];
  return pieces >= 3 ? t.three : pieces === 2 ? t.two : 0;
}

/** "+25% armor", "+10% Speed", "+3% dodge and crit". */
export function describeSetBonus(theme: SetTheme, pieces: number, b: Balance = DEFAULT_BALANCE): string {
  const x = setBonus(theme, pieces, b);
  const p = `+${Math.round(x * 100)}%`;
  return theme === 'guard' ? `${p} armor` : theme === 'swift' ? `${p} Speed` : `${p} dodge and crit`;
}

/** "Iron set 2/3 · Guard: +25% armor (3/3: +50% armor)", or "… · Guard: +50% armor" with all three. */
export function setLine(set: WornSet, b: Balance = DEFAULT_BALANCE): string {
  const theme = b.gear.sets.themes[set.theme].name;
  const now = `${materialName(set.tier, b)} set ${set.pieces}/3 · ${theme}: ${describeSetBonus(set.theme, set.pieces, b)}`;
  return set.pieces >= 3 ? now : `${now} (3/3: ${describeSetBonus(set.theme, 3, b)})`;
}

/**
 * What wearing `item` would do for its set, for the Gear screen's recipes:
 * "Completes the Iron set (Keen)" when it would be the third piece, "Iron set
 * 2/3" when the second, or null when it adds nothing (a weapon, or the piece is already worn).
 */
export function setHint(eq: Equipment, item: Item, b: Balance = DEFAULT_BALANCE): string | null {
  if (!SET_SLOTS.includes(item.slot)) return null;
  const count = (e: Equipment) => SET_SLOTS.filter((slot) => wornItem(e, slot, b)?.tier === item.tier).length;
  const before = count(eq);
  const after = count({ ...eq, [item.slot]: item.id });
  if (after <= before || after < 2) return null;
  return after >= 3 ? `Completes the ${setName(item.tier, b)}` : `${materialName(item.tier, b)} set ${after}/3`;
}

/** "Completed the Iron set (Keen)", "Completed the Iron set (Keen), Steel set (Guard)", or null. */
export function setsCompletedLine(tiers: readonly number[], b: Balance = DEFAULT_BALANCE): string | null {
  if (tiers.length === 0) return null;
  return `Completed the ${tiers.map((t) => setName(t, b)).join(', ')}`;
}

/** "Iron set (Guard)". */
export const setName = (tier: number, b: Balance = DEFAULT_BALANCE) =>
  `${materialName(tier, b)} set (${b.gear.sets.themes[setTheme(tier, b)].name})`;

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
  let speed = 1;
  const set = wornSet(eq, b);
  if (set) {
    const x = setBonus(set.theme, set.pieces, b);
    if (set.theme === 'guard') armor += Math.ceil(armor * x - 1e-9);
    else if (set.theme === 'swift') speed += x;
    else {
      dodge += x;
      crit += x;
    }
  }
  return {
    attack,
    swing: Math.max(1, Math.round(swing)),
    armor,
    dodge: Math.min(b.gear.dodgeCap, chance(dodge)),
    crit: Math.min(b.gear.critCap, chance(crit)),
    speed,
  };
}

/**
 * A dropped item goes on if its slot is empty or it beats the worn one
 * (beats: weapons by tier then rarity, armor by stats; the worn one goes to
 * the bag); otherwise it goes to the bag. With the auto-equip setting off, every drop goes to the bag.
 * Doesn't check the bag cap (see gainItem).
 */
export function takeItem(s: GameState, id: string, b: Balance = DEFAULT_BALANCE): GameState {
  const item = getItem(id, b);
  if (!item) return s;
  const worn = wornItem(s.equipment, item.slot, b);
  if (!s.settings.autoEquip || (worn && !beats(item, worn, b))) return { ...s, bag: [...s.bag, id] };
  return {
    ...s,
    equipment: { ...s.equipment, [item.slot]: id },
    bag: worn ? [...s.bag, worn.id] : s.bag,
  };
}

/** What became of a found item: kept (worn or bagged) or sold, and the gold of every sale it caused. */
export interface Gain {
  state: GameState;
  kept: boolean;
  sold: number;
  gold: number;
}

/**
 * The hero finds an item: one they already own is sold for its value;
 * otherwise it is taken (takeItem), and if the bag is then over the cap, the
 * weakest bag item (lowest tier, then rarity, then oldest) is sold, which can
 * be the new one.
 */
export function gainItem(s: GameState, id: string, b: Balance = DEFAULT_BALANCE): Gain {
  const item = getItem(id, b);
  if (!item) return { state: s, kept: false, sold: 0, gold: 0 };
  s = logItem(s, id, b);
  if (ownedItems(s).includes(id)) {
    const gold = itemValue(item, b);
    return { state: { ...s, gold: s.gold + gold }, kept: false, sold: 1, gold };
  }
  const capped = capBag(takeItem(s, id, b), b);
  return { state: capped.state, kept: !capped.soldIds.includes(id), sold: capped.soldIds.length, gold: capped.gold };
}

/**
 * Sell the weakest bag items (lowest tier, then rarity, then oldest) until the
 * bag is within its cap. Returns the ids sold and their gold.
 */
export function capBag(s: GameState, b: Balance = DEFAULT_BALANCE): { state: GameState; soldIds: string[]; gold: number } {
  let next = s;
  const soldIds: string[] = [];
  let gold = 0;
  while (next.bag.length > Math.max(0, b.gear.bagCap)) {
    let weakest = 0;
    let worst = getItem(next.bag[0], b);
    for (let i = 1; i < next.bag.length; i++) {
      const it = getItem(next.bag[i], b);
      if (it && (!worst || compareItems(it, worst) < 0)) {
        worst = it;
        weakest = i;
      }
    }
    const value = worst ? itemValue(worst, b) : 0;
    soldIds.push(next.bag[weakest]);
    next = { ...next, bag: next.bag.filter((_, i) => i !== weakest), gold: next.gold + value };
    gold += value;
  }
  return { state: next, soldIds, gold };
}

/** Turn auto-equip of better drops on or off. */
export function setAutoEquip(state: GameState, on: boolean): GameState {
  return { ...state, settings: { ...state.settings, autoEquip: on } };
}

/**
 * Wear an item from the bag; whatever was in that slot goes to the bag.
 * Returns the same state if the item isn't in the bag.
 */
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

/** "Found Rare Iron Helm, Copper Boots, Bronze Sword +2 more", or null when nothing was found. */
export function foundLine(ids: readonly string[], b: Balance = DEFAULT_BALANCE, show = 3): string | null {
  const names = ids.map((id) => getItem(id, b)?.name).filter((n): n is string => n !== undefined);
  if (names.length === 0) return null;
  const more = names.length - show;
  return `Found ${names.slice(0, show).join(', ')}${more > 0 ? ` +${more} more` : ''}`;
}

/** "Sold 3 items for 120 gold" (duplicates and a full bag's weakest), or null when nothing was sold. */
export function soldLine(sold: number, gold: number): string | null {
  if (sold <= 0) return null;
  return `Sold ${sold} item${sold === 1 ? '' : 's'} for ${gold.toLocaleString()} gold`;
}
