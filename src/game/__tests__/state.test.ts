import { deserialize, initialState, serialize } from '../state';

describe('state persistence', () => {
  it('round-trips', () => {
    const s = {
      ...initialState(),
      floor: 4,
      distance: 12.5,
      enemyHp: 7,
      nextEnemy: 1,
      hp: 33,
      gold: 12,
      deepestFloor: 6,
      lastSyncAt: '2026-01-01T00:00:00.000Z',
      stepLedger: { '2025-12-31': 4000, '2026-01-01': 120 },
    };
    expect(deserialize(serialize(s))).toEqual(s);
  });

  it('migrates a version 2 save with an empty step ledger', () => {
    const { stepLedger: _omit, ...rest } = { ...initialState(), gold: 5, lastSyncAt: '2026-12-13T13:52:38.920Z' };
    const s = deserialize(JSON.stringify({ ...rest, version: 2 }));
    expect(s).toMatchObject({ version: 3, gold: 5, lastSyncAt: '2026-12-13T13:52:38.920Z', stepLedger: {} });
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
      version: 3,
      floor: 1,
      gold: 77,
      totalSteps: 12_345,
      upgrades: { attack: 0, hp: 0, speed: 3 },
      lastSyncAt: '2026-12-01T00:00:00.000Z',
    });
  });

  it('falls back to a new game for a broken version 1 save', () => {
    expect(deserialize('{"version":1,"gold":-1}')).toEqual(initialState());
  });
});
