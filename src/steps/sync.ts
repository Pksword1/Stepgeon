import { addToWalkReport, applyStepsWithTimeline, type DelveReport, type GameState, type Timeline } from '../game';
import type { StepSource } from './StepSource';

/** Health Connect only returns ~30 days of history without extra permission. */
export const MAX_SYNC_WINDOW_MS = 30 * 24 * 60 * 60 * 1000;

export type SyncStatus = 'ok' | 'unavailable' | 'no-permission' | 'error';

export interface SyncResult {
  state: GameState;
  report: DelveReport | null;
  /** What happened, in order, for the corridor view (null when the sync failed). */
  timeline: Timeline | null;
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
 * Besides today, how many earlier days are re-read on every sync. Step apps
 * (Samsung Health especially) can write steps to Health Connect late, with
 * their original timestamps, so a day is not final until it is over and its
 * stragglers have arrived.
 */
export const RECHECK_DAYS = 1;

/** Local calendar day as "YYYY-MM-DD". */
export function dayKey(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

/** Local midnight `n` days after the day containing `d` (DST-safe). */
export function addDays(d: Date, n: number): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
}

/**
 * Count the steps not yet credited, day by day. Each day in range is re-read
 * in full and only the increase over its ledger entry is credited, so steps
 * that reach Health Connect after a sync (with earlier timestamps) still
 * count. A day with no ledger entry (first sync, or a save from before the
 * ledger) counts from the sync window start, as before, then gets an entry.
 */
async function countNewSteps(
  lastSyncAt: string | null,
  ledger: Readonly<Record<string, number>>,
  source: StepSource,
  now: Date,
): Promise<{ steps: number; ledger: Record<string, number> }> {
  const { start: windowStart } = syncWindow(lastSyncAt, now);
  const today = startOfDay(now);
  const keepFrom = dayKey(addDays(today, -RECHECK_DAYS));
  let day = addDays(startOfDay(windowStart), lastSyncAt ? -RECHECK_DAYS : 0);
  const earliest = startOfDay(new Date(now.getTime() - MAX_SYNC_WINDOW_MS));
  if (day < earliest) day = earliest;

  let steps = 0;
  const next: Record<string, number> = {};
  for (; day <= today; day = addDays(day, 1)) {
    // Read to the end of the day even for today: some apps (Samsung Health)
    // write one record spanning a long interval, and Health Connect prorates a
    // record that only partly overlaps the query, so stopping at `now` would
    // count only part of steps already taken.
    const dayEnd = addDays(day, 1);
    const key = dayKey(day);
    const total = await source.getStepsBetween(day, dayEnd);
    const credited = ledger[key];
    if (credited !== undefined) {
      steps += Math.max(0, total - credited);
    } else {
      const from = day < windowStart ? windowStart : day;
      if (from < dayEnd) steps += await source.getStepsBetween(from, dayEnd);
    }
    if (key >= keepFrom) next[key] = Math.max(total, credited ?? 0);
  }
  return { steps, ledger: next };
}

/**
 * Read steps not yet credited and turn them into offline progress.
 * On failure the state is returned unchanged (lastSyncAt and the ledger not
 * advanced), so steps are never lost, only delayed.
 */
export async function syncSteps(
  state: GameState,
  source: StepSource,
  now: Date,
): Promise<SyncResult> {
  try {
    if (!(await source.isAvailable())) return { state, report: null, timeline: null, status: 'unavailable' };
    if (!(await source.hasPermission())) return { state, report: null, timeline: null, status: 'no-permission' };

    const { steps, ledger } = await countNewSteps(state.lastSyncAt, state.stepLedger, source, now);
    const { state: next, report, timeline } = applyStepsWithTimeline(state, steps);
    // The card is updated in the same state as the steps, so they are saved together.
    const withCard = addToWalkReport(next, report, now.toISOString());
    return {
      state: { ...withCard, lastSyncAt: now.toISOString(), stepLedger: ledger },
      report,
      timeline,
      status: 'ok',
    };
  } catch {
    return { state, report: null, timeline: null, status: 'error' };
  }
}
