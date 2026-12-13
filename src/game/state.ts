import { DEFAULT_BALANCE, heroMaxHp, type Balance, type PermanentLevels, type StatLevels } from './balance';
import { isRngState, seedRng } from './rng';
import { STATE_VERSION, type GameState, type WalkReport } from './types';

const noStats = (): StatLevels => ({ attack: 0, hp: 0, speed: 0 });
const noPermanent = (): PermanentLevels => ({ might: 0, vigor: 0, stride: 0, greed: 0 });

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
    fightTicks: 0,
    hp: heroMaxHp(upgrades, perm, b),
    gold: 0,
    deepestFloor: 1,
    upgrades,
    prestige: { points: 0, count: 0, upgrades: perm },
    records: { deepestFloor: 1, blackouts: 0, enemiesDefeated: 0 },
    totalSteps: 0,
    lastSyncAt: null,
    stepLedger: {},
    rng: seedRng(seed),
    walkReport: null,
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

/** A saved card, null for "no card", or undefined when the value is invalid. */
function parseWalkReport(v: unknown): WalkReport | null | undefined {
  if (v === null) return null;
  const fields = intFields(v, REPORT_FIELDS);
  if (!fields || !isRecord(v) || typeof v.since !== 'string') return undefined;
  return { ...fields, since: v.since };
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
 * Versions 2 to 5 share a shape. Version 3 adds the per-day step ledger: a
 * version 2 save starts with an empty ledger, so its next sync counts from
 * lastSyncAt as before and then switches to per-day re-reads. Version 4 adds
 * the random-number state (older saves get `newSeed`) and the saved card
 * (older saves have none). Version 5 adds the current fight's swing timer
 * (older saves start it at 0).
 */
function parseV2toV5(d: Record<string, unknown>, newSeed: number): GameState | null {
  const stepLedger = d.version === 2 ? {} : parseLedger(d.stepLedger);
  const v4 = d.version === 4 || d.version === 5;
  // Version 5 adds the swing timer of the current fight; older fights restart it at 0.
  const fightTicks = d.version === 5 ? d.fightTicks : 0;
  const rng = v4 ? d.rng : seedRng(newSeed);
  const walkReport = v4 ? parseWalkReport(d.walkReport) : null;
  const upgrades = intFields(d.upgrades, ['attack', 'hp', 'speed'] as const);
  const p = d.prestige;
  const permanent = isRecord(p) ? intFields(p.upgrades, ['might', 'vigor', 'stride', 'greed'] as const) : null;
  const records = intFields(d.records, ['deepestFloor', 'blackouts', 'enemiesDefeated'] as const);
  if (
    !stepLedger ||
    !isRngState(rng) ||
    !isNonNegInt(fightTicks) ||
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
    fightTicks: d.enemyHp === null ? 0 : fightTicks,
    hp: d.hp,
    gold: d.gold,
    deepestFloor: Math.max(d.deepestFloor, d.floor),
    upgrades,
    prestige: { points: p.points, count: p.count, upgrades: permanent },
    records,
    totalSteps: d.totalSteps,
    lastSyncAt: d.lastSyncAt,
    stepLedger,
    rng,
    walkReport,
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
        : d.version === 2 || d.version === 3 || d.version === 4 || d.version === STATE_VERSION
          ? parseV2toV5(d, newSeed)
          : null;
    return parsed ?? fresh();
  } catch {
    return fresh();
  }
}
