import { initialState } from '../../game';
import { FakeStepSource } from '../FakeStepSource';
import { dayKey, MAX_SYNC_WINDOW_MS, startOfDay, syncSteps, syncWindow } from '../sync';

const NOW = new Date('2026-06-15T18:00:00');

describe('syncWindow', () => {
  it('starts at the beginning of today on first sync', () => {
    expect(syncWindow(null, NOW).start).toEqual(startOfDay(NOW));
  });

  it('starts at the last sync otherwise', () => {
    const last = '2026-06-15T10:00:00.000Z';
    expect(syncWindow(last, NOW).start).toEqual(new Date(last));
  });

  it('caps the window at 30 days', () => {
    const { start } = syncWindow('2020-01-01T00:00:00.000Z', NOW);
    expect(NOW.getTime() - start.getTime()).toBe(MAX_SYNC_WINDOW_MS);
  });

  it('never starts in the future', () => {
    expect(syncWindow('2030-01-01T00:00:00.000Z', NOW).start).toEqual(NOW);
  });
});

describe('syncSteps', () => {
  it('credits steps since the start of today on first sync', async () => {
    const source = new FakeStepSource();
    source.addSteps(5000, new Date('2026-06-14T12:00:00')); // yesterday: ignored
    source.addSteps(700, new Date('2026-06-15T09:00:00'));

    const { state, report, status, timeline } = await syncSteps(initialState(), source, NOW);
    expect(status).toBe('ok');
    expect(report?.steps).toBe(700);
    expect(timeline?.segments[0]).toMatchObject({ kind: 'walk', floor: 1, steps: 270, enemyAhead: 'rat' });
    expect(state.totalSteps).toBe(700);
    expect(state.distance).toBeGreaterThan(0);
    expect(state.lastSyncAt).toBe(NOW.toISOString());
  });

  it('only counts new steps on later syncs', async () => {
    const source = new FakeStepSource();
    source.addSteps(100, new Date('2026-06-15T09:00:00'));
    const first = await syncSteps(initialState(), source, NOW);

    source.addSteps(40, new Date('2026-06-15T19:00:00'));
    const later = new Date('2026-06-15T20:00:00');
    const second = await syncSteps(first.state, source, later);
    expect(second.report?.steps).toBe(40);
    expect(second.state.totalSteps).toBe(140);
  });

  it('leaves state untouched without permission', async () => {
    const source = new FakeStepSource({ granted: false });
    const start = initialState();
    const result = await syncSteps(start, source, NOW);
    expect(result).toEqual({ state: start, report: null, timeline: null, status: 'no-permission' });
  });

  it('reports unavailable providers', async () => {
    const source = new FakeStepSource({ available: false });
    const result = await syncSteps(initialState(), source, NOW);
    expect(result.status).toBe('unavailable');
  });

  it('does not advance lastSyncAt when reading fails', async () => {
    const source = new FakeStepSource();
    source.getStepsBetween = () => Promise.reject(new Error('boom'));
    const start = initialState();
    const result = await syncSteps(start, source, NOW);
    expect(result.status).toBe('error');
    expect(result.state).toBe(start);
  });
});

describe('syncSteps and the While-you-walked card', () => {
  it('starts a card on the first walk and adds later walks to it', async () => {
    const source = new FakeStepSource();
    source.addSteps(700, new Date('2026-06-15T09:00:00'));
    const first = await syncSteps(initialState(), source, NOW);
    expect(first.state.walkReport).toMatchObject({ steps: 700, fromFloor: 1, since: NOW.toISOString() });

    source.addSteps(300, new Date('2026-06-15T19:00:00'));
    const later = new Date('2026-06-15T20:00:00');
    const second = await syncSteps(first.state, source, later);
    expect(second.state.walkReport).toMatchObject({
      steps: 1000,
      fromFloor: 1,
      toFloor: second.state.floor,
      since: NOW.toISOString(),
    });
  });

  it('leaves the card alone when a sync finds no new steps', async () => {
    const source = new FakeStepSource();
    source.addSteps(700, new Date('2026-06-15T09:00:00'));
    const first = await syncSteps(initialState(), source, NOW);
    const again = await syncSteps(first.state, source, new Date('2026-06-15T20:00:00'));
    expect(again.report?.steps).toBe(0);
    expect(again.state.walkReport).toEqual(first.state.walkReport);
  });

  it('does not start a card from zero steps', async () => {
    const { state } = await syncSteps(initialState(), new FakeStepSource(), NOW);
    expect(state.walkReport).toBeNull();
  });
});

describe('syncSteps with late-arriving steps', () => {
  const at = (iso: string) => new Date(iso);

  it('credits steps that reach Health Connect after a sync with earlier timestamps', async () => {
    // Real case: 9 steps credited at 08:49, then Samsung Health backfilled 23 more timestamped before it.
    const source = new FakeStepSource();
    source.addSteps(9, at('2026-06-15T07:00:00'));
    const first = await syncSteps(initialState(), source, at('2026-06-15T08:49:00'));
    expect(first.state.totalSteps).toBe(9);

    source.addSteps(23, at('2026-06-15T06:30:00'));
    const second = await syncSteps(first.state, source, at('2026-06-15T08:52:00'));
    expect(second.report?.steps).toBe(23);
    expect(second.state.totalSteps).toBe(32);
  });

  it('never counts the same steps twice across repeated syncs', async () => {
    const source = new FakeStepSource();
    source.addSteps(500, at('2026-06-15T09:00:00'));
    let state = initialState();
    for (const t of ['10:00', '11:00', '12:00']) {
      state = (await syncSteps(state, source, at(`2026-06-15T${t}:00`))).state;
    }
    expect(state.totalSteps).toBe(500);
  });

  it("picks up yesterday's late steps after midnight", async () => {
    const source = new FakeStepSource();
    source.addSteps(1000, at('2026-06-14T20:00:00'));
    const evening = await syncSteps(initialState(), source, at('2026-06-14T22:00:00'));
    source.addSteps(300, at('2026-06-14T21:30:00')); // arrives late
    source.addSteps(50, at('2026-06-15T07:00:00'));
    const morning = await syncSteps(evening.state, source, at('2026-06-15T08:00:00'));
    expect(morning.report?.steps).toBe(350);
    expect(morning.state.totalSteps).toBe(1350);
  });

  it('upgrades a save without a ledger without double counting', async () => {
    const source = new FakeStepSource();
    source.addSteps(9, at('2026-06-15T07:00:00'));
    source.addSteps(40, at('2026-06-15T09:00:00'));
    const old = { ...initialState(), totalSteps: 9, lastSyncAt: at('2026-06-15T08:00:00').toISOString() };
    const { state } = await syncSteps(old, source, at('2026-06-15T10:00:00'));
    expect(state.totalSteps).toBe(49);
    expect(state.stepLedger).toEqual({ '2026-06-14': 0, '2026-06-15': 49 });
  });

  it('does not go backwards when Health Connect totals drop', async () => {
    const source = new FakeStepSource();
    source.addSteps(100, at('2026-06-15T09:00:00'));
    const first = await syncSteps(initialState(), source, at('2026-06-15T10:00:00'));
    source.clear();
    source.addSteps(60, at('2026-06-15T09:00:00'));
    const second = await syncSteps(first.state, source, at('2026-06-15T11:00:00'));
    expect(second.state.totalSteps).toBe(100);
    expect(second.state.stepLedger['2026-06-15']).toBe(100);
  });

  it('keeps only today and the recheck days in the ledger', async () => {
    const source = new FakeStepSource();
    const old = { ...initialState(), lastSyncAt: at('2026-06-10T12:00:00').toISOString() };
    const { state } = await syncSteps(old, source, at('2026-06-15T12:00:00'));
    expect(Object.keys(state.stepLedger).sort()).toEqual(['2026-06-14', '2026-06-15']);
  });

  it('does not touch the ledger when reading fails', async () => {
    const source = new FakeStepSource();
    source.addSteps(100, at('2026-06-15T09:00:00'));
    const first = await syncSteps(initialState(), source, at('2026-06-15T10:00:00'));
    source.getStepsBetween = () => Promise.reject(new Error('boom'));
    const second = await syncSteps(first.state, source, at('2026-06-15T11:00:00'));
    expect(second.state).toBe(first.state);
  });

  it("reads to the end of today, so a record ending after now counts in full", async () => {
    const source = new FakeStepSource();
    source.getStepsBetween = async (start, end) => {
      // One 32-step record spanning the day, prorated like Health Connect.
      const dayStart = new Date('2026-06-15T00:00:00').getTime();
      const dayEnd = new Date('2026-06-16T00:00:00').getTime();
      const overlap = Math.max(0, Math.min(end.getTime(), dayEnd) - Math.max(start.getTime(), dayStart));
      return Math.round((32 * overlap) / (dayEnd - dayStart));
    };
    const { state } = await syncSteps(initialState(), source, at('2026-06-15T09:00:00'));
    expect(state.totalSteps).toBe(32);
  });

  it('formats day keys in local time', () => {
    expect(dayKey(at('2026-01-05T23:30:00'))).toBe('2026-01-05');
  });
});
