import { applySteps, type DelveReport, type GameState } from '../game';
import type { StepSource } from './StepSource';

/** Health Connect only returns ~30 days of history without extra permission. */
export const MAX_SYNC_WINDOW_MS = 30 * 24 * 60 * 60 * 1000;

export type SyncStatus = 'ok' | 'unavailable' | 'no-permission' | 'error';

export interface SyncResult {
  state: GameState;
  report: DelveReport | null;
  status: SyncStatus;
}

export function startOfDay(d: Date): Date {
  const s = new Date(d);
  s.setHours(0, 0, 0, 0);
  return s;
}

/**
 * The window of steps not yet credited: from the last sync (or the start of
 * today on first launch) up to `now`, capped at MAX_SYNC_WINDOW_MS.
 */
export function syncWindow(lastSyncAt: string | null, now: Date): { start: Date; end: Date } {
  const parsed = lastSyncAt ? new Date(lastSyncAt) : null;
  let start = parsed && !Number.isNaN(parsed.getTime()) ? parsed : startOfDay(now);
  const earliest = new Date(now.getTime() - MAX_SYNC_WINDOW_MS);
  if (start < earliest) start = earliest;
  if (start > now) start = now;
  return { start, end: now };
}

/**
 * Read steps since the last sync and turn them into offline progress.
 * On failure the state is returned unchanged (lastSyncAt not advanced), so
 * steps are never lost, only delayed.
 */
export async function syncSteps(
  state: GameState,
  source: StepSource,
  now: Date,
): Promise<SyncResult> {
  try {
    if (!(await source.isAvailable())) return { state, report: null, status: 'unavailable' };
    if (!(await source.hasPermission())) return { state, report: null, status: 'no-permission' };

    const { start, end } = syncWindow(state.lastSyncAt, now);
    const steps = await source.getStepsBetween(start, end);
    const { state: next, report } = applySteps(state, steps);
    return {
      state: { ...next, lastSyncAt: end.toISOString() },
      report,
      status: 'ok',
    };
  } catch {
    return { state, report: null, status: 'error' };
  }
}
