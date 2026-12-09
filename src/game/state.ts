import { STATE_VERSION, type GameState } from './types';

export function initialState(): GameState {
  return {
    version: STATE_VERSION,
    floor: 1,
    floorProgress: 0,
    gold: 0,
    totalSteps: 0,
    upgrades: { boots: 0 },
    lastSyncAt: null,
  };
}

export function serialize(state: GameState): string {
  return JSON.stringify(state);
}

const isNonNegInt = (v: unknown): v is number =>
  typeof v === 'number' && Number.isInteger(v) && v >= 0;

/** Parse saved state; falls back to a fresh game on missing or invalid data. */
export function deserialize(raw: string | null | undefined): GameState {
  if (!raw) return initialState();
  try {
    const d = JSON.parse(raw) as Partial<GameState> | null;
    if (
      !d ||
      d.version !== STATE_VERSION ||
      !isNonNegInt(d.floor) ||
      d.floor < 1 ||
      !isNonNegInt(d.floorProgress) ||
      !isNonNegInt(d.gold) ||
      !isNonNegInt(d.totalSteps) ||
      !d.upgrades ||
      !isNonNegInt(d.upgrades.boots) ||
      !(d.lastSyncAt === null || typeof d.lastSyncAt === 'string')
    ) {
      return initialState();
    }
    return {
      version: STATE_VERSION,
      floor: d.floor,
      floorProgress: d.floorProgress,
      gold: d.gold,
      totalSteps: d.totalSteps,
      upgrades: { boots: d.upgrades.boots },
      lastSyncAt: d.lastSyncAt,
    };
  } catch {
    return initialState();
  }
}
