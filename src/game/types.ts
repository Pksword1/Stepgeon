export const STATE_VERSION = 1;

export interface Upgrades {
  /** Boots of Striding: each level boosts how much progress a step is worth. */
  boots: number;
}

export interface GameState {
  version: typeof STATE_VERSION;
  /** The floor currently being delved (1-based). */
  floor: number;
  /** Progress points accumulated toward clearing `floor`. */
  floorProgress: number;
  gold: number;
  /** Lifetime steps credited to the game. */
  totalSteps: number;
  upgrades: Upgrades;
  /** ISO timestamp of the last successful step sync, or null if never synced. */
  lastSyncAt: string | null;
}

export interface DelveReport {
  steps: number;
  progress: number;
  floorsCleared: number;
  goldEarned: number;
  fromFloor: number;
  toFloor: number;
}
