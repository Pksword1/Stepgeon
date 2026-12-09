import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';

import { buyBoots as buyBootsPure, type DelveReport, type GameState } from '@/game';
import { loadGame, saveGame } from '@/storage/gameStorage';
import { getStepSource, syncSteps, type StepSource, type SyncStatus } from '@/steps';

export interface UseGame {
  state: GameState | null;
  lastReport: DelveReport | null;
  status: SyncStatus | 'loading';
  source: StepSource;
  sync: () => Promise<void>;
  buyBoots: () => void;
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

  const buyBoots = useCallback(() => {
    if (stateRef.current) commit(buyBootsPure(stateRef.current));
  }, [commit]);

  const requestPermission = useCallback(async () => {
    await source.requestPermission();
    await sync();
  }, [source, sync]);

  return { state, lastReport, status, source, sync, buyBoots, requestPermission };
}
