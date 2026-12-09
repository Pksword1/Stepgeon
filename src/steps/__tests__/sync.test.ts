import { floorCost, initialState } from '../../game';
import { FakeStepSource } from '../FakeStepSource';
import { MAX_SYNC_WINDOW_MS, startOfDay, syncSteps, syncWindow } from '../sync';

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
    source.addSteps(floorCost(1) + 50, new Date('2026-06-15T09:00:00'));

    const { state, report, status } = await syncSteps(initialState(), source, NOW);
    expect(status).toBe('ok');
    expect(report?.steps).toBe(floorCost(1) + 50);
    expect(state.floor).toBe(2);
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
    expect(result).toEqual({ state: start, report: null, status: 'no-permission' });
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
