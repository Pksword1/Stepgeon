import { DEFAULT_BALANCE, heroMaxHp, type Balance, type PermanentLevels, type StatLevels } from './balance';
import { getItem, noComponents, noEquipment, SLOTS, wornItem, type Equipment } from './gear';
import { creatureIds, emptyLogbook, placeIds, type Logbook } from './logbook';
import { isRngState, seedRng } from './rng';
import { STATE_VERSION, type GameState, type Settings, type WalkReport } from './types';

const noStats = (): StatLevels => ({ attack: 0, hp: 0, speed: 0 });
export const defaultSettings = (): Settings => ({ autoEquip: true });
const noPermanent = (): PermanentLevels => ({ might: 0, vigor: 0, stride: 0, greed: 0, legacy: 0, headStart: 0 });

/** A fresh game. `seed` starts its random numbers; the app passes a random one. */
export function initialState(b: Balance = DEFAULT_BALANCE, seed = 1): GameState {
  const upgrades = noStats();
  const perm = noPermanent();
  return {
    version: STATE_VERSION,
    floor: 1,
    distance: 0,
    nextEnemy: 0,
    enemyHp: null,
    chest: false,
    fightTicks: 0,
    hp: heroMaxHp(upgrades, perm, b),
    gold: 0,
    deepestFloor: 1,
    stepsSinceDeeper: 0,
    upgrades,
    equipment: noEquipment(),
    bag: [],
    components: noComponents(b),
    prestige: { points: 0, count: 0, upgrades: perm },
    records: { deepestFloor: 1, blackouts: 0, enemiesDefeated: 0 },
    totalSteps: 0,
    lastSyncAt: null,
    stepLedger: {},
    rng: seedRng(seed),
    walkReport: null,
    logbook: emptyLogbook(seedRng(seed)),
    settings: defaultSettings(),
  };
}

export function serialize(state: GameState): string {
  return JSON.stringify(state);
}

const isNonNegInt = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 0;
const isNonNeg = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 0;
const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;
const isSyncAt = (v: unknown): v is string | null => v === null || typeof v === 'string';
const DAY_KEY = /^\d{4}-\d{2}-\d{2}$/;

function parseLedger(v: unknown): Record<string, number> | null {
  if (!isRecord(v)) return null;
  const out: Record<string, number> = {};
  for (const [k, n] of Object.entries(v)) {
    if (!DAY_KEY.test(k) || !isNonNegInt(n)) return null;
    out[k] = n;
  }
  return out;
}

const REPORT_FIELDS = [
  'steps',
  'fromFloor',
  'toFloor',
  'deepestFloor',
  'floorsCleared',
  'enemiesDefeated',
  'goldEarned',
  'blackouts',
] as const;

const isItemList = (v: unknown): v is string[] =>
  Array.isArray(v) && v.every((id) => typeof id === 'string' && getItem(id, DEFAULT_BALANCE) !== null);

const LOOT_FIELDS = ['chestsOpened', 'itemsSold', 'saleGold'] as const;

/**
 * A saved card, null for "no card", or undefined when the value is invalid.
 * Cards from before gear found no items; cards from before chests opened none and sold nothing.
 */
function parseWalkReport(
  v: unknown,
  hasItems: boolean,
  hasLoot: boolean,
  hasComponents: boolean,
  hasSets: boolean,
  hasLogbook: boolean,
): WalkReport | null | undefined {
  if (v === null) return null;
  const fields = intFields(v, REPORT_FIELDS);
  const loot = hasLoot ? intFields(v, LOOT_FIELDS) : { chestsOpened: 0, itemsSold: 0, saleGold: 0 };
  if (!fields || !loot || !isRecord(v) || typeof v.since !== 'string') return undefined;
  const itemsFound = hasItems ? v.itemsFound : [];
  if (!isItemList(itemsFound)) return undefined;
  const componentsGained = hasComponents ? parseComponents(v.componentsGained, false) : {};
  if (!componentsGained) return undefined;
  const setsCompleted = hasSets ? v.setsCompleted : [];
  if (!Array.isArray(setsCompleted) || !setsCompleted.every((t) => Number.isInteger(t) && t >= 1)) return undefined;
  const logbookWritten = hasLogbook ? v.logbookWritten : [];
  if (!Array.isArray(logbookWritten) || !logbookWritten.every((e) => typeof e === 'string' && isEntryId(e))) return undefined;
  return { ...fields, itemsFound, ...loot, componentsGained, setsCompleted: setsCompleted as number[], logbookWritten: logbookWritten as string[], since: v.since };
}

/**
 * Component counts: whole numbers by known component id. With `full`, every
 * kind is filled in (missing = 0), as the hero carries them.
 */
function parseComponents(v: unknown, full: boolean): Record<string, number> | null {
  if (!isRecord(v)) return null;
  const known = DEFAULT_BALANCE.gear.components;
  const out: Record<string, number> = full ? noComponents(DEFAULT_BALANCE) : {};
  for (const [k, n] of Object.entries(v)) {
    if (!Object.prototype.hasOwnProperty.call(known, k) || !isNonNegInt(n)) return null;
    out[k] = n;
  }
  return out;
}

/** A logbook entry id: an enemy type, a place or an item id. */
const isEntryId = (e: string) => creatureIds(DEFAULT_BALANCE).includes(e) || placeIds(DEFAULT_BALANCE).includes(e) || getItem(e, DEFAULT_BALANCE) !== null;

const uniqueOf = (v: unknown, ok: (e: string) => boolean): v is string[] =>
  Array.isArray(v) && v.every((e) => typeof e === 'string' && ok(e)) && new Set(v).size === v.length;

/** A saved logbook, or null when invalid. */
function parseLogbook(v: unknown): Logbook | null {
  if (!isRecord(v)) return null;
  const creatures = creatureIds(DEFAULT_BALANCE);
  const places = placeIds(DEFAULT_BALANCE);
  if (!uniqueOf(v.creatures, (e) => creatures.includes(e))) return null;
  if (!uniqueOf(v.places, (e) => places.includes(e))) return null;
  if (!uniqueOf(v.items, (e) => getItem(e, DEFAULT_BALANCE) !== null)) return null;
  if (!isRecord(v.kills) || !Object.entries(v.kills).every(([k, n]) => creatures.includes(k) && isNonNegInt(n))) return null;
  if (!(v.findIn === null || (isNonNegInt(v.findIn) && v.findIn >= 1)) || !isRngState(v.rng)) return null;
  return { creatures: v.creatures, kills: v.kills as Record<string, number>, places: v.places, items: v.items, findIn: v.findIn, rng: v.rng };
}

/** Saved gear: each slot holds null or the id of an item for that slot. */
function parseSettings(v: unknown): Settings | null {
  return isRecord(v) && typeof v.autoEquip === 'boolean' ? { autoEquip: v.autoEquip } : null;
}

function parseEquipment(v: unknown): Equipment | null {
  if (!isRecord(v)) return null;
  const out = noEquipment();
  for (const slot of SLOTS) {
    const id = v[slot];
    if (id === null || id === undefined) continue;
    if (typeof id !== 'string') return null;
    out[slot] = id;
    if (wornItem(out, slot, DEFAULT_BALANCE) === null) return null;
  }
  return out;
}

function intFields<K extends string>(v: unknown, keys: readonly K[]): Record<K, number> | null {
  if (!isRecord(v)) return null;
  const out = {} as Record<K, number>;
  for (const k of keys) {
    if (!isNonNegInt(v[k])) return null;
    out[k] = v[k];
  }
  return out;
}

/**
 * Version 1 was the old progress-points loop (floors of a different size, one
 * Boots upgrade). Keep the gold, lifetime steps, sync time and Boots (as Speed);
 * the hero starts the new dungeon from floor 1.
 */
function migrateV1(d: Record<string, unknown>, newSeed: number): GameState | null {
  const boots = isRecord(d.upgrades) ? d.upgrades.boots : undefined;
  if (!isNonNegInt(d.gold) || !isNonNegInt(d.totalSteps) || !isNonNegInt(boots) || !isSyncAt(d.lastSyncAt)) {
    return null;
  }
  const s = initialState(DEFAULT_BALANCE, newSeed);
  const upgrades = { ...s.upgrades, speed: boots };
  return { ...s, gold: d.gold, totalSteps: d.totalSteps, upgrades, lastSyncAt: d.lastSyncAt };
}

/**
 * Versions 2 to 7 share a shape. Version 3 adds the per-day step ledger: a
 * version 2 save starts with an empty ledger, so its next sync counts from
 * lastSyncAt as before and then switches to per-day re-reads. Version 4 adds
 * the random-number state (older saves get `newSeed`) and the saved card
 * (older saves have none). Version 5 adds the current fight's swing timer
 * (older saves start it at 0). Version 6 adds gear: worn items and the bag (older
 * saves start with none), and the items found on the card. Version 7 adds the
 * settings (older saves get the defaults). Version 8 adds the Legacy permanent
 * upgrade (older saves start it at 0). Version 9 adds rarity to item ids (older
 * ids read as Common, unchanged), the floor's chest (older saves have none) and
 * chests and sales on the card (none). Version 10 adds crafting components
 * (older saves carry none) and components on the card (none). Version 11 adds
 * the armor sets completed on the card (none). Version 12 adds the Head Start
 * permanent upgrade (older saves start it at 0). Version 13 adds the steps
 * since the run's last new deepest floor (older saves start at 0). Version 14 adds the
 * logbook (older saves start with an empty one, its random numbers taken from the
 * save's) and the logbook entries on the card (none).
 */
function parseV2toV14(d: Record<string, unknown>, newSeed: number): GameState | null {
  const stepLedger = d.version === 2 ? {} : parseLedger(d.stepLedger);
  const v4 = typeof d.version === 'number' && d.version >= 4;
  const v6 = typeof d.version === 'number' && d.version >= 6;
  const settings = typeof d.version === 'number' && d.version >= 7 ? parseSettings(d.settings) : defaultSettings();
  const equipment = v6 ? parseEquipment(d.equipment) : noEquipment();
  const bag = v6 ? d.bag : [];
  // Version 5 adds the swing timer of the current fight; older fights restart it at 0.
  const fightTicks = d.version === 5 || v6 ? d.fightTicks : 0;
  const rng = v4 ? d.rng : seedRng(newSeed);
  const v9 = typeof d.version === 'number' && d.version >= 9;
  const v10 = typeof d.version === 'number' && d.version >= 10;
  const v11 = typeof d.version === 'number' && d.version >= 11;
  const v14 = d.version === STATE_VERSION;
  const walkReport = v4 ? parseWalkReport(d.walkReport, v6, v9, v10, v11, v14) : null;
  // Version 14 adds the logbook; older saves start with an empty one.
  const logbook = v14 ? parseLogbook(d.logbook) : isRngState(rng) ? emptyLogbook(rng) : null;
  const components = v10 ? parseComponents(d.components, true) : noComponents(DEFAULT_BALANCE);
  const chest = v9 ? d.chest : false;
  const upgrades = intFields(d.upgrades, ['attack', 'hp', 'speed'] as const);
  const p = d.prestige;
  const additive = isRecord(p) ? intFields(p.upgrades, ['might', 'vigor', 'stride', 'greed'] as const) : null;
  // Version 8 adds Legacy; older saves start it at 0.
  const legacy = typeof d.version === 'number' && d.version >= 8 && isRecord(p) && isRecord(p.upgrades) ? p.upgrades.legacy : 0;
  // Version 12 adds Head Start; older saves start it at 0.
  const headStart = typeof d.version === 'number' && d.version >= 12 && isRecord(p) && isRecord(p.upgrades) ? p.upgrades.headStart : 0;
  const headStartOk = isNonNegInt(headStart) && headStart <= DEFAULT_BALANCE.headStart.costs.length;
  const permanent = additive && isNonNegInt(legacy) && headStartOk ? { ...additive, legacy, headStart } : null;
  // Version 13 adds the steps since the run's last new deepest floor; older saves start at 0.
  const stepsSinceDeeper = d.version === 13 || d.version === STATE_VERSION ? d.stepsSinceDeeper : 0;
  const records = intFields(d.records, ['deepestFloor', 'blackouts', 'enemiesDefeated'] as const);
  if (
    !stepLedger ||
    !logbook ||
    !settings ||
    !equipment ||
    !isItemList(bag) ||
    !components ||
    !isRngState(rng) ||
    !isNonNegInt(fightTicks) ||
    typeof chest !== 'boolean' ||
    walkReport === undefined ||
    !upgrades ||
    !permanent ||
    !records ||
    !isRecord(p) ||
    !isNonNegInt(p.points) ||
    !isNonNegInt(p.count) ||
    !isNonNegInt(d.floor) ||
    d.floor < 1 ||
    !isNonNeg(d.distance) ||
    !isNonNegInt(d.nextEnemy) ||
    !(d.enemyHp === null || isNonNegInt(d.enemyHp)) ||
    !isNonNegInt(d.hp) ||
    !isNonNegInt(d.gold) ||
    !isNonNegInt(d.deepestFloor) ||
    !isNonNegInt(stepsSinceDeeper) ||
    !isNonNegInt(d.totalSteps) ||
    !isSyncAt(d.lastSyncAt)
  ) {
    return null;
  }
  return {
    version: STATE_VERSION,
    floor: d.floor,
    distance: d.distance,
    nextEnemy: d.nextEnemy,
    enemyHp: d.enemyHp,
    chest,
    fightTicks: d.enemyHp === null ? 0 : fightTicks,
    hp: d.hp,
    gold: d.gold,
    deepestFloor: Math.max(d.deepestFloor, d.floor),
    stepsSinceDeeper,
    upgrades,
    equipment,
    bag,
    components,
    prestige: { points: p.points, count: p.count, upgrades: permanent },
    records,
    totalSteps: d.totalSteps,
    lastSyncAt: d.lastSyncAt,
    stepLedger,
    rng,
    walkReport,
    logbook,
    settings,
  };
}

/**
 * Parse saved state; migrates older versions and falls back to a fresh game on
 * invalid data. `newSeed` seeds the random numbers of a fresh game or of a save
 * from before they existed; the app passes a random one.
 */
export function deserialize(raw: string | null | undefined, newSeed = 1): GameState {
  const fresh = () => initialState(DEFAULT_BALANCE, newSeed);
  if (!raw) return fresh();
  try {
    const d: unknown = JSON.parse(raw);
    if (!isRecord(d)) return fresh();
    const parsed =
      d.version === 1
        ? migrateV1(d, newSeed)
        : d.version === 2 || d.version === 3 || d.version === 4 || d.version === 5 || d.version === 6 || d.version === 7 || d.version === 8 || d.version === 9 || d.version === 10 || d.version === 11 || d.version === 12 || d.version === 13 || d.version === STATE_VERSION
          ? parseV2toV14(d, newSeed)
          : null;
    return parsed ?? fresh();
  } catch {
    return fresh();
  }
}
