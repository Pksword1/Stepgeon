import { deserialize, initialState, serialize } from '../state';

describe('state persistence', () => {
  it('round-trips', () => {
    const s = {
      ...initialState(),
      floor: 4,
      distance: 12.5,
      enemyHp: 7,
      fightTicks: 3,
      nextEnemy: 1,
      hp: 33,
      gold: 12,
      deepestFloor: 6,
      lastSyncAt: '2026-01-01T00:00:00.000Z',
      stepLedger: { '2025-12-31': 4000, '2026-01-01': 120 },
      rng: 0xdeadbeef,
      walkReport: {
        steps: 3000,
        fromFloor: 2,
        toFloor: 3,
        deepestFloor: 3,
        floorsCleared: 1,
        enemiesDefeated: 4,
        goldEarned: 30,
        blackouts: 0,
        itemsFound: ['boots:1', 'helm:1'],
        chestsOpened: 1,
        itemsSold: 2,
        saleGold: 12,
        componentsGained: { hide: 3, tusk: 2 },
        setsCompleted: [4],
        logbookWritten: ['rat', 'old-well', 'helm:1'], homestonesEarned: 0,
        since: '2026-01-01T08:10:00.000Z',
      },
      equipment: { weapon: 'maul:2', head: 'helm:1', body: null, feet: 'boots:1' },
      bag: ['sword:1'],
      components: { hide: 7, scrap: 0, tusk: 2 },
      logbook: { creatures: ['rat'], kills: { rat: 40, goblin: 3 }, places: ['old-well'], items: ['helm:1', 'maul:2:rare'], findIn: 1234, rng: 77 },
    };
    expect(deserialize(serialize(s))).toEqual(s);
  });

  it('migrates a version 2 save with an empty step ledger', () => {
    const { stepLedger: _omit, ...rest } = { ...initialState(), gold: 5, lastSyncAt: '2026-12-13T13:52:38.920Z' };
    const s = deserialize(JSON.stringify({ ...rest, version: 2 }));
    expect(s).toMatchObject({ version: 15, gold: 5, lastSyncAt: '2026-12-13T13:52:38.920Z', stepLedger: {} });
  });

  it('rejects a malformed step ledger', () => {
    const bad = JSON.stringify({ ...initialState(), stepLedger: { yesterday: 5 } });
    expect(deserialize(bad)).toEqual(initialState());
  });

  it.each([null, '', 'not json', '{}', '{"version":99}', 'null'])('falls back to a new game for %p', (raw) => {
    expect(deserialize(raw)).toEqual(initialState());
  });

  it('rejects negative values', () => {
    const bad = serialize({ ...initialState(), gold: -5 });
    expect(deserialize(bad)).toEqual(initialState());
  });

  it('migrates a version 1 save: keeps gold, steps, sync time and Boots as Speed', () => {
    const v1 = JSON.stringify({
      version: 1,
      floor: 9,
      floorProgress: 120,
      gold: 77,
      totalSteps: 12_345,
      upgrades: { boots: 3 },
      lastSyncAt: '2026-12-01T00:00:00.000Z',
    });
    const s = deserialize(v1);
    expect(s).toMatchObject({
      version: 15,
      floor: 1,
      gold: 77,
      totalSteps: 12_345,
      upgrades: { attack: 0, hp: 0, speed: 3 },
      lastSyncAt: '2026-12-01T00:00:00.000Z',
    });
  });

  it('migrates a version 3 save: progress kept, no card, a new random seed', () => {
    const { rng: _r, walkReport: _w, ...rest } = {
      ...initialState(),
      gold: 9,
      floor: 3,
      stepLedger: { '2026-12-13': 500 },
    };
    const s = deserialize(JSON.stringify({ ...rest, version: 3 }), 1234);
    expect(s).toEqual({ ...initialState(undefined, 1234), gold: 9, floor: 3, deepestFloor: 3, stepLedger: { '2026-12-13': 500 } });
    expect(s.walkReport).toBeNull();
    expect(s.rng).toBe(1234);
  });

  it('keeps the random state of a version 4 save, whatever new seed is offered', () => {
    const saved = { ...initialState(undefined, 42), gold: 3 };
    expect(deserialize(serialize(saved), 999).rng).toBe(42);
  });

  it('migrates a version 4 save mid-fight: enemy HP kept, swing timer restarts', () => {
    const { fightTicks: _f, ...rest } = { ...initialState(undefined, 5), distance: 255, enemyHp: 4, nextEnemy: 0, hp: 60 };
    const s = deserialize(JSON.stringify({ ...rest, version: 4 }));
    expect(s).toMatchObject({ version: 15, distance: 255, enemyHp: 4, hp: 60, fightTicks: 0, rng: 5 });
  });

  it('keeps the swing timer of a version 5 fight, and drops it when not fighting', () => {
    const fighting = { ...initialState(), distance: 255, enemyHp: 4, fightTicks: 3 };
    expect(deserialize(serialize(fighting)).fightTicks).toBe(3);
    const walking = { ...initialState(), fightTicks: 3 };
    expect(deserialize(serialize(walking)).fightTicks).toBe(0);
  });

  it('seeds a fresh game with the new seed', () => {
    expect(deserialize(null, 77)).toEqual(initialState(undefined, 77));
    expect(deserialize('not json', 77).rng).toBe(77);
  });

  it.each([
    ['a negative random state', { rng: -1 }],
    ['a fractional swing timer', { fightTicks: 1.5 }],
    ['a missing swing timer', { fightTicks: undefined }],
    ['a fractional random state', { rng: 1.5 }],
    ['a missing random state', { rng: undefined }],
    ['a card without its start time', { walkReport: { ...initialState(), steps: 5 } }],
    ['a card with a negative total', {
      walkReport: { steps: -1, fromFloor: 1, toFloor: 1, deepestFloor: 1, floorsCleared: 0, enemiesDefeated: 0, goldEarned: 0, blackouts: 0, since: 'x' },
    }],
  ])('falls back to a new game for %s', (_name, patch) => {
    expect(deserialize(JSON.stringify({ ...initialState(), gold: 5, ...patch }))).toEqual(initialState());
  });

  it('falls back to a new game for a broken version 1 save', () => {
    expect(deserialize('{"version":1,"gold":-1}')).toEqual(initialState());
  });
});
