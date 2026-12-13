import { DEFAULT_BALANCE, heroMaxHp, type Balance, type PermanentLevels, type StatLevels } from './balance';
import { STATE_VERSION, type GameState } from './types';

const noStats = (): StatLevels => ({ attack: 0, hp: 0, speed: 0 });
const noPermanent = (): PermanentLevels => ({ might: 0, vigor: 0, stride: 0, greed: 0 });

export function initialState(b: Balance = DEFAULT_BALANCE): GameState {
  const upgrades = noStats();
  const perm = noPermanent();
  return {
    version: STATE_VERSION,
    floor: 1,
    distance: 0,
    nextEnemy: 0,
    enemyHp: null,
    hp: heroMaxHp(upgrades, perm, b),
    gold: 0,
    deepestFloor: 1,
    upgrades,
    prestige: { points: 0, count: 0, upgrades: perm },
    records: { deepestFloor: 1, blackouts: 0, enemiesDefeated: 0 },
    totalSteps: 0,
    lastSyncAt: null,
    stepLedger: {},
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
function migrateV1(d: Record<string, unknown>): GameState | null {
  const boots = isRecord(d.upgrades) ? d.upgrades.boots : undefined;
  if (!isNonNegInt(d.gold) || !isNonNegInt(d.totalSteps) || !isNonNegInt(boots) || !isSyncAt(d.lastSyncAt)) {
    return null;
  }
  const s = initialState();
  const upgrades = { ...s.upgrades, speed: boots };
  return { ...s, gold: d.gold, totalSteps: d.totalSteps, upgrades, lastSyncAt: d.lastSyncAt };
}

/**
 * Versions 2 and 3 share a shape; version 3 adds the per-day step ledger.
 * A version 2 save starts with an empty ledger, so its next sync counts from
 * lastSyncAt as before and then switches to per-day re-reads.
 */
function parseV2orV3(d: Record<string, unknown>): GameState | null {
  const stepLedger = d.version === 2 ? {} : parseLedger(d.stepLedger);
  const upgrades = intFields(d.upgrades, ['attack', 'hp', 'speed'] as const);
  const p = d.prestige;
  const permanent = isRecord(p) ? intFields(p.upgrades, ['might', 'vigor', 'stride', 'greed'] as const) : null;
  const records = intFields(d.records, ['deepestFloor', 'blackouts', 'enemiesDefeated'] as const);
  if (
    !stepLedger ||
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
    hp: d.hp,
    gold: d.gold,
    deepestFloor: Math.max(d.deepestFloor, d.floor),
    upgrades,
    prestige: { points: p.points, count: p.count, upgrades: permanent },
    records,
    totalSteps: d.totalSteps,
    lastSyncAt: d.lastSyncAt,
    stepLedger,
  };
}

/** Parse saved state; migrates older versions and falls back to a fresh game on invalid data. */
export function deserialize(raw: string | null | undefined): GameState {
  if (!raw) return initialState();
  try {
    const d: unknown = JSON.parse(raw);
    if (!isRecord(d)) return initialState();
    const parsed = d.version === 1 ? migrateV1(d) : d.version === 2 || d.version === STATE_VERSION ? parseV2orV3(d) : null;
    return parsed ?? initialState();
  } catch {
    return initialState();
  }
}
