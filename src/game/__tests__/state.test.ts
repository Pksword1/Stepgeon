import { deserialize, initialState, serialize } from '../state';

describe('state persistence', () => {
  it('round-trips', () => {
    const s = { ...initialState(), floor: 4, gold: 12, lastSyncAt: '2026-01-01T00:00:00.000Z' };
    expect(deserialize(serialize(s))).toEqual(s);
  });

  it.each([null, '', 'not json', '{}', '{"version":99}', 'null'])(
    'falls back to a new game for %p',
    (raw) => {
      expect(deserialize(raw)).toEqual(initialState());
    },
  );

  it('rejects negative values', () => {
    const bad = serialize({ ...initialState(), gold: -5 });
    expect(deserialize(bad)).toEqual(initialState());
  });
});
