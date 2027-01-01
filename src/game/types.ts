import type { PermanentLevels, StatLevels } from './balance';
import type { Equipment } from './gear';
import type { Hometown } from './hometown';
import type { Logbook } from './logbook';

export const STATE_VERSION = 15;

/** Crafting components the hero carries, by component id (Hide, Scrap, Tusk). */
export type Components = Record<string, number>;

export interface PrestigeState {
  /** Unspent prestige points. */
  points: number;
  /** How many times the player has prestiged. */
  count: number;
  /** Permanent upgrade levels: survive prestige. */
  upgrades: PermanentLevels;
}

export interface GameState {
  version: typeof STATE_VERSION;
  /** The floor the hero is on (1-based). */
  floor: number;
  /** Distance walked into the current floor. */
  distance: number;
  /** Index of the next enemy on this floor that hasn't been beaten (= enemy count when all are down). */
  nextEnemy: number;
  /** HP of the enemy being fought, or null when the hero is walking. */
  enemyHp: number | null;
  /** An unopened treasure chest stands on this floor (at the chest spot). Rolled each time the hero starts a floor. */
  chest: boolean;
  /** Ticks (steps) spent in the current fight, so swing timing carries over between syncs. 0 when walking. */
  fightTicks: number;
  /** Current hero HP. Never heals during a run; refills on blackout and prestige. */
  hp: number;
  gold: number;
  /** Deepest floor reached in this prestige cycle (unlocks prestige). */
  deepestFloor: number;
  /** Steps walked since this run last reached a new deepest floor (the prestige hint). Reset by prestige. */
  stepsSinceDeeper: number;
  /** Gold upgrade levels: reset on prestige. */
  upgrades: StatLevels;
  /** Worn gear (item ids): reset on prestige, kept on blackout. */
  equipment: Equipment;
  /** Items found this run and not worn (ids, oldest first). Reset on prestige, kept on blackout. */
  bag: string[];
  /** Crafting components carried: reset on prestige, kept on blackout. */
  components: Components;
  prestige: PrestigeState;
  /** Lifetime records, never reset. */
  records: {
    deepestFloor: number;
    blackouts: number;
    enemiesDefeated: number;
  };
  /** Lifetime steps credited to the game. */
  totalSteps: number;
  /** ISO timestamp of the last successful step sync, or null if never synced. */
  lastSyncAt: string | null;
  /**
   * Step totals already credited, per local day ("YYYY-MM-DD"), for the recent
   * days that are re-read on each sync. Health Connect can receive steps late
   * with earlier timestamps (Samsung Health writes in batches); re-reading the
   * whole day and crediting only the increase means those steps still count.
   */
  stepLedger: Record<string, number>;
  /** Seeded random-number state (see rng.ts). Every random outcome draws from it. */
  rng: number;
  /** The "While you walked…" card: every walk since the player last dismissed it, or null. */
  walkReport: WalkReport | null;
  /** The logbook: lifetime collection and its bonuses, kept through blackout and prestige. */
  logbook: Logbook;
  /** The Hometown: Homestones, farm, stove and potions, kept through blackout and prestige. */
  hometown: Hometown;
  /** Player settings: kept through blackout and prestige. */
  settings: Settings;
}

export interface Settings {
  /** A dropped item with better stats than the worn one goes straight on (otherwise every drop goes to the bag). */
  autoEquip: boolean;
}

/** What happened during one batch of steps: the "While you walked…" card. */
export interface DelveReport {
  steps: number;
  fromFloor: number;
  toFloor: number;
  /** Deepest floor reached during this batch. */
  deepestFloor: number;
  floorsCleared: number;
  enemiesDefeated: number;
  goldEarned: number;
  blackouts: number;
  /** Items found (from enemies and chests) and kept (ids), in order. */
  itemsFound: string[];
  /** Treasure chests opened. */
  chestsOpened: number;
  /** Items sold (duplicates and a full bag's weakest) and the gold they made (also in goldEarned). */
  itemsSold: number;
  saleGold: number;
  /** Components gathered from enemies and chests, by id (only kinds gathered). */
  componentsGained: Components;
  /** Armor sets completed by auto-equip (a third piece put on), by material tier, in order. */
  setsCompleted: number[];
  /** Logbook entries written (creature ids, place ids, item entries "kind:tier"), in order. */
  logbookWritten: string[];
  /** Homestones earned (from steps and new deepest floors). */
  homestonesEarned: number;
}

/** The saved "While you walked…" card: reports added up since `since`. */
export interface WalkReport extends DelveReport {
  /** ISO time of the first sync this card counts. */
  since: string;
}
