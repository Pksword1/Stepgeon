import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';

import {
  buyPermanent as buyPermanentPure,
  buyUpgrade as buyUpgradePure,
  prestige as prestigePure,
  type DelveReport,
  type GameState,
  type PermanentKey,
  type StatKey,
} from '@/game';
import { loadGame, saveGame } from '@/storage/gameStorage';
import { getStepSource, syncSteps, type StepSource, type SyncStatus } from '@/steps';

export interface UseGame {
  state: GameState | null;
  lastReport: DelveReport | null;
  status: SyncStatus | 'loading';
  source: StepSource;
  sync: () => Promise<void>;
  buyUpgrade: (stat: StatKey) => void;
  buyPermanent: (key: PermanentKey) => void;
  prestige: () => void;
  requestPermission: () => Promise<void>;
}

/**
 * Owns the game state on screen: loads it, syncs steps on mount and whenever
 * the app returns to the foreground, and persists every change.
 */
export function useGame(): UseGame {
  const source = getStepSource();
  const [state, setState] = useState<GameState | null>(null);
  const [lastReport, setLastReport] = useState<DelveReport | null>(null);
  const [status, setStatus] = useState<SyncStatus | 'loading'>('loading');
  const stateRef = useRef<GameState | null>(null);
  const syncing = useRef(false);

  const commit = useCallback((next: GameState) => {
    stateRef.current = next;
    setState(next);
    void saveGame(next);
  }, []);

  const sync = useCallback(async () => {
    if (syncing.current) return;
    syncing.current = true;
    try {
      const current = stateRef.current ?? (await loadGame());
      const result = await syncSteps(current, source, new Date());
      commit(result.state);
      setStatus(result.status);
      if (result.report && result.report.steps > 0) setLastReport(result.report);
    } finally {
      syncing.current = false;
    }
  }, [source, commit]);

  useEffect(() => {
    void sync();
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') void sync();
    });
    return () => sub.remove();
  }, [sync]);

  const apply = useCallback(
    (fn: (s: GameState) => GameState) => {
      if (stateRef.current) commit(fn(stateRef.current));
    },
    [commit],
  );

  const buyUpgrade = useCallback((stat: StatKey) => apply((s) => buyUpgradePure(s, stat)), [apply]);
  const buyPermanent = useCallback((key: PermanentKey) => apply((s) => buyPermanentPure(s, key)), [apply]);
  const prestige = useCallback(() => {
    apply((s) => prestigePure(s));
    setLastReport(null);
  }, [apply]);

  const requestPermission = useCallback(async () => {
    await source.requestPermission();
    await sync();
  }, [source, sync]);

  return { state, lastReport, status, source, sync, buyUpgrade, buyPermanent, prestige, requestPermission };
}
