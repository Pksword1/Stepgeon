import { DEFAULT_BALANCE, type Balance } from './balance';
import { getItem } from './gear';
import { nextRandom } from './rng';
import type { GameState } from './types';

/**
 * The logbook: a lifetime collection that survives prestige. Creature entries
 * are written by chance when an enemy type is beaten, place entries by chance
 * on steps walked in a biome, item entries the first time an item of a kind
 * and material comes to the hero. Every entry adds a small bonus, capped by
 * the number of entries.
 */
export interface Logbook {
  /** Enemy type ids with a written entry, in the order written. */
  creatures: string[];
  /** Lifetime kills by enemy type id. */
  kills: Record<string, number>;
  /** Place ids found, in the order found. */
  places: string[];
  /** Item entries (item ids: kind, material tier and rarity), in the order written. */
  items: string[];
  /** Walking steps left until the next place is found (in a biome with places left), or null before the first draw. */
  findIn: number | null;
  /** The logbook's own random numbers, so its rolls never change what drops or how fights go. */
  rng: number;
}

export type CreatureRole = 'quick' | 'middle' | 'heavy';

export interface LogbookBalance {
  /** Chance a kill writes the type's entry, by the type's role in its biome. */
  creatureChance: Record<CreatureRole, number>;
  /** Chance each walking step in a biome with places left finds the next one. */
  placeChance: number;
  /** Item entries exist for the first itemTiers materials. */
  itemTiers: number;
  /** Bonus per entry: Attack per creature, chest chance per place, gold per item. */
  attackPerCreature: number;
  /** Added to the chance of a chest on each floor start, per place. */
  chestPerPlace: number;
  goldPerItem: number;
}

/** Mixed into the game's seed for the logbook's own random numbers. */
const LOGBOOK_SALT = 0x5bd1e995;

/** An empty logbook whose random numbers start from the game's random-number state `rng`. */
export const emptyLogbook = (rng: number): Logbook => ({ creatures: [], kills: {}, places: [], items: [], findIn: null, rng: (rng ^ LOGBOOK_SALT) >>> 0 });

/** quick / middle / heavy: where the type stands in its biome's line-ups. */
export function creatureRole(typeId: string, b: Balance = DEFAULT_BALANCE): CreatureRole {
  for (const biome of b.biomes) {
    const last = biome.roster[biome.roster.length - 1];
    if (last[last.length - 1] === typeId) return 'heavy';
    if (biome.roster[0][0] === typeId) return 'quick';
  }
  return 'middle';
}

/** Every creature entry, biome by biome (quick, middle, heavy). */
export function creatureIds(b: Balance = DEFAULT_BALANCE): string[] {
  const out: string[] = [];
  for (const biome of b.biomes) for (const line of biome.roster) for (const t of line) if (!out.includes(t)) out.push(t);
  return out;
}

export function placeIds(b: Balance = DEFAULT_BALANCE): string[] {
  return b.biomes.flatMap((bi) => (bi.places ?? []).map((p) => p.id));
}

/** Item entry for an item id (the id itself: kind, tier, rarity), or null past the logged materials. */
export function itemEntry(id: string, b: Balance = DEFAULT_BALANCE): string | null {
  const item = getItem(id, b);
  if (!item || item.tier > b.logbook.itemTiers) return null;
  return id;
}

export function itemEntryCount(b: Balance = DEFAULT_BALANCE): number {
  return Object.keys(b.gear.kinds).length * b.logbook.itemTiers * (1 + Object.keys(b.gear.rarities).length);
}

export interface LogbookBonus {
  attack: number;
  gold: number;
  /** Added to the chest chance. */
  chest: number;
}

/** Multipliers from the entries written (1 = none). */
export function logbookBonus(lb: Logbook, b: Balance = DEFAULT_BALANCE): LogbookBonus {
  return {
    attack: 1 + b.logbook.attackPerCreature * lb.creatures.length,
    gold: 1 + b.logbook.goldPerItem * lb.items.length,
    chest: b.logbook.chestPerPlace * lb.places.length,
  };
}

/** Write the item entry for an item that came to the hero (found, crafted or from the kit). */
export function logItem(s: GameState, id: string, b: Balance = DEFAULT_BALANCE): GameState {
  const e = itemEntry(id, b);
  if (!e || s.logbook.items.includes(e)) return s;
  return { ...s, logbook: { ...s.logbook, items: [...s.logbook.items, e] } };
}

/** A kill: counted, and the type's entry written by chance (one draw while unwritten). Returns the written id, if any. */
export function logKill(s: GameState, typeId: string, b: Balance = DEFAULT_BALANCE): { state: GameState; written: string | null } {
  const lb = s.logbook;
  const kills = { ...lb.kills, [typeId]: (lb.kills[typeId] ?? 0) + 1 };
  if (lb.creatures.includes(typeId)) return { state: { ...s, logbook: { ...lb, kills } }, written: null };
  const chance = b.logbook.creatureChance[creatureRole(typeId, b)];
  if (chance <= 0) return { state: { ...s, logbook: { ...lb, kills } }, written: null };
  const r = nextRandom(lb.rng);
  const hit = r.value < chance;
  return {
    state: { ...s, logbook: { ...lb, rng: r.state, kills, creatures: hit ? [...lb.creatures, typeId] : lb.creatures } },
    written: hit ? typeId : null,
  };
}

/** The next place left to find in the biome of `biomeId`, or null. */
export function nextPlace(lb: Logbook, biomeId: string, b: Balance = DEFAULT_BALANCE): string | null {
  if (b.logbook.placeChance <= 0) return null;
  const biome = b.biomes.find((x) => x.id === biomeId);
  return biome?.places?.find((p) => !lb.places.includes(p.id))?.id ?? null;
}

/** Walking steps until the next find: geometric with placeChance per step (at least 1). One draw. */
export function drawFindIn(s: GameState, b: Balance = DEFAULT_BALANCE): GameState {
  const p = b.logbook.placeChance;
  const r = nextRandom(s.logbook.rng);
  const n = p >= 1 ? 1 : Math.max(1, Math.ceil(Math.log(1 - r.value) / Math.log(1 - p)));
  return { ...s, logbook: { ...s.logbook, rng: r.state, findIn: n } };
}

/** The place with id `id` and its biome, or null. */
export function findPlace(id: string, b: Balance = DEFAULT_BALANCE): { biome: string; name: string; note: string } | null {
  for (const biome of b.biomes) {
    const p = biome.places?.find((x) => x.id === id);
    if (p) return { biome: biome.id, name: p.name, note: p.note ?? '' };
  }
  return null;
}

/** What an entry is called: the creature, the place, or the item with its rarity ("Rare Copper Helm"). */
export function entryName(id: string, b: Balance = DEFAULT_BALANCE): string {
  const type = b.enemyTypes[id];
  if (type) return type.name;
  const place = findPlace(id, b);
  if (place) return place.name;
  return getItem(id, b)?.name ?? id;
}

/** "New in the logbook: Goblin, Old Well, Rare Copper Helm +2 more" (creatures and places first), or null. */
export function logbookLine(ids: readonly string[], b: Balance = DEFAULT_BALANCE, show = 3): string | null {
  if (ids.length === 0) return null;
  const isItem = (id: string) => !b.enemyTypes[id] && !findPlace(id, b);
  const ordered = [...ids.filter((id) => !isItem(id)), ...ids.filter(isItem)];
  const named = ordered.slice(0, show).map((id) => entryName(id, b)).join(', ');
  const more = ordered.length - show;
  return `New in the logbook: ${named}${more > 0 ? ` +${more} more` : ''}`;
}

/** "Attack +4% · Chests +3% · Gold +7.4%": the bonus totals. */
export function bonusLine(lb: Logbook, b: Balance = DEFAULT_BALANCE): string {
  const pct = (x: number) => `+${Number((x * 100).toFixed(1))}%`;
  const bonus = logbookBonus(lb, b);
  return `Attack ${pct(bonus.attack - 1)} · Chests ${pct(bonus.chest)} · Gold ${pct(bonus.gold - 1)}`;
}

/** "Creatures 4/15 · Places 3/15 · Items 37/150". */
export function countsLine(lb: Logbook, b: Balance = DEFAULT_BALANCE): string {
  return `Creatures ${lb.creatures.length}/${creatureIds(b).length} · Places ${lb.places.length}/${placeIds(b).length} · Items ${lb.items.length}/${itemEntryCount(b)}`;
}
