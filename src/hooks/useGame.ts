import { createContext, createElement, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';

import {
  buyPermanent as buyPermanentPure,
  buyPermanentMax as buyPermanentMaxPure,
  spendAllGold as spendAllGoldPure,
  buyUpgrade as buyUpgradePure,
  dismissWalkReport,
  wearItem as wearItemPure,
  brew as brewPure,
  build as buildPure,
  collectTown,
  drink as drinkPure,
  plant as plantPure,
  repeatAll as repeatAllPure,
  type BuildingId,
  craft as craftPure,
  setAutoEquip as setAutoEquipPure,
  prestige as prestigePure,
  type GameState,
  type PermanentKey,
  type StatKey,
} from '@/game';
import type { PlaybackRequest } from '@/corridor/CorridorCanvas';
import { playbackMode } from '@/corridor/playback';
import { loadGame, saveGame } from '@/storage/gameStorage';
import { getStepSource, syncSteps, type StepSource, type SyncStatus } from '@/steps';

/** While the app is in the foreground it also syncs this often, so the corridor can show steps live. */
export const LIVE_SYNC_MS = 15_000;

export interface UseGame {
  state: GameState | null;
  status: SyncStatus | 'loading';
  source: StepSource;
  /** The latest synced steps for the corridor to play, or null. */
  playback: PlaybackRequest | null;
  /** 'open' (start or return to the foreground; the default) replays the steps, 'live' plays them at walking pace. */
  sync: (reason?: 'open' | 'live') => Promise<void>;
  buyUpgrade: (stat: StatKey) => void;
  buyPermanent: (key: PermanentKey) => void;
  /** "Max": as many levels of one permanent upgrade as the points allow. */
  buyPermanentMax: (key: PermanentKey) => void;
  /** "Spend all gold": cheapest level first until nothing is affordable. */
  spendAllGold: () => void;
  prestige: () => void;
  /** "Got it" on the While-you-walked card. */
  dismissReport: () => void;
  /** Wear an item from the bag (by its id). */
  wearItem: (id: string) => void;
  /** Craft an item (by its id) from components; it goes straight on. */
  craft: (id: string) => void;
  /** Settings: a better drop goes straight on (on) or every drop goes to the bag (off). */
  setAutoEquip: (on: boolean) => void;
  /** Hometown: pay for a building, plant a plot, brew potions, drink one, and "Repeat all". */
  build: (id: BuildingId) => void;
  plant: (plot: number, crop: string) => void;
  brew: (crop: string, count: number) => void;
  drink: (crop: string) => void;
  repeatTown: () => void;
  /** Bring in ripe crops and finished potions now (every sync does it too). */
  collect: () => void;
  requestPermission: () => Promise<void>;
}

/**
 * Owns the game state for every screen (one GameProvider in the root layout): loads it, syncs steps on mount, whenever the
 * app returns to the foreground and every LIVE_SYNC_MS while it stays there,
 * and persists every change. Each sync that credits steps becomes a playback
 * for the corridor view.
 */
function useGameState(): UseGame {
  const source = getStepSource();
  const [state, setState] = useState<GameState | null>(null);
  const [status, setStatus] = useState<SyncStatus | 'loading'>('loading');
  const stateRef = useRef<GameState | null>(null);
  const syncing = useRef(false);
  const [playback, setPlayback] = useState<PlaybackRequest | null>(null);
  const playbackId = useRef(0);

  const commit = useCallback((next: GameState) => {
    stateRef.current = next;
    setState(next);
    void saveGame(next);
  }, []);

  const sync = useCallback(
    async (reason: 'open' | 'live' = 'open') => {
    if (syncing.current) return;
    syncing.current = true;
    try {
      const current = stateRef.current ?? (await loadGame());
      const result = await syncSteps(current, source, new Date());
      // Ripe crops and finished potions come in on every sync, even when the steps couldn't be read.
      commit(collectTown(result.state, Date.now()));
      setStatus(result.status);
      if (result.timeline && result.report && result.report.steps > 0) {
        playbackId.current += 1;
        setPlayback({
          id: playbackId.current,
          mode: playbackMode(reason, result.report.steps),
          timeline: result.timeline,
          before: current,
        });
      }
    } finally {
      syncing.current = false;
    }
    },
    [source, commit],
  );

  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | null = null;
    const startLive = () => {
      if (timer === null) timer = setInterval(() => void sync('live'), LIVE_SYNC_MS);
    };
    const stopLive = () => {
      if (timer !== null) clearInterval(timer);
      timer = null;
    };
    void sync('open');
    if (AppState.currentState === 'active' || AppState.currentState == null) startLive();
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') {
        void sync('open');
        startLive();
      } else {
        stopLive();
      }
    });
    return () => {
      sub.remove();
      stopLive();
    };
  }, [sync]);

  const apply = useCallback(
    (fn: (s: GameState) => GameState) => {
      if (stateRef.current) commit(fn(stateRef.current));
    },
    [commit],
  );

  const buyUpgrade = useCallback((stat: StatKey) => apply((s) => buyUpgradePure(s, stat)), [apply]);
  const buyPermanent = useCallback((key: PermanentKey) => apply((s) => buyPermanentPure(s, key)), [apply]);
  const buyPermanentMax = useCallback((key: PermanentKey) => apply((s) => buyPermanentMaxPure(s, key).state), [apply]);
  const spendAllGold = useCallback(() => apply((s) => spendAllGoldPure(s).state), [apply]);
  const prestige = useCallback(() => apply((s) => prestigePure(s)), [apply]);
  const dismissReport = useCallback(() => apply(dismissWalkReport), [apply]);
  const wearItem = useCallback((id: string) => apply((s) => wearItemPure(s, id)), [apply]);
  const craft = useCallback((id: string) => apply((s) => craftPure(s, id)), [apply]);
  const setAutoEquip = useCallback((on: boolean) => apply((s) => setAutoEquipPure(s, on)), [apply]);

  const build = useCallback((id: BuildingId) => apply((s) => buildPure(s, id)), [apply]);
  const plant = useCallback((plot: number, crop: string) => apply((s) => plantPure(s, plot, crop, Date.now())), [apply]);
  const brew = useCallback((crop: string, count: number) => apply((s) => brewPure(s, crop, count, Date.now())), [apply]);
  const drink = useCallback((crop: string) => apply((s) => drinkPure(s, crop)), [apply]);
  const repeatTown = useCallback(() => apply((s) => repeatAllPure(s, Date.now())), [apply]);
  const collect = useCallback(() => {
    const s = stateRef.current;
    const next = s && collectTown(s, Date.now());
    if (next && next !== s) commit(next);
  }, [commit]);

  const requestPermission = useCallback(async () => {
    await source.requestPermission();
    await sync();
  }, [source, sync]);

  return {
    state,
    status,
    source,
    playback,
    sync,
    buyUpgrade,
    buyPermanent,
    buyPermanentMax,
    spendAllGold,
    prestige,
    dismissReport,
    wearItem,
    craft,
    setAutoEquip,
    build,
    plant,
    brew,
    drink,
    repeatTown,
    collect,
    requestPermission,
  };
}

const GameContext = createContext<UseGame | null>(null);

/** Holds the one game for all screens: loads, syncs and saves it. */
export function GameProvider({ children }: { children: ReactNode }) {
  return createElement(GameContext.Provider, { value: useGameState() }, children);
}

/** The game, from the GameProvider in the root layout. */
export function useGame(): UseGame {
  const game = useContext(GameContext);
  if (!game) throw new Error('useGame needs a GameProvider');
  return game;
}
