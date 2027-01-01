import { prestige } from '../prestige';
import { addToWalkReport, dismissWalkReport, mergeReports, reachedBiomeLine } from '../report';
import { initialState } from '../state';
import type { DelveReport } from '../types';

const walk = (over: Partial<DelveReport>): DelveReport => ({
  steps: 0,
  fromFloor: 1,
  toFloor: 1,
  deepestFloor: 1,
  floorsCleared: 0,
  enemiesDefeated: 0,
  goldEarned: 0,
  blackouts: 0,
  itemsFound: [],
  chestsOpened: 0,
  itemsSold: 0,
  saleGold: 0,
  componentsGained: {},
  setsCompleted: [],
  logbookWritten: [], homestonesEarned: 0,
  ...over,
});

const MORNING = '2026-12-13T08:10:00.000Z';
const NOON = '2026-12-13T12:00:00.000Z';

describe('While-you-walked card', () => {
  it('starts a card from a walk with steps, counting from now', () => {
    const first = walk({ steps: 3000, fromFloor: 2, toFloor: 3, deepestFloor: 3, floorsCleared: 1, enemiesDefeated: 4, goldEarned: 30 });
    const s = addToWalkReport(initialState(), first, MORNING);
    expect(s.walkReport).toEqual({ ...first, since: MORNING });
  });

  it('adds up several opens until dismissed', () => {
    const a = walk({ steps: 3000, fromFloor: 2, toFloor: 3, deepestFloor: 3, floorsCleared: 1, enemiesDefeated: 4, goldEarned: 30, componentsGained: { hide: 2 } });
    const b = walk({ steps: 2000, fromFloor: 3, toFloor: 1, deepestFloor: 4, floorsCleared: 1, enemiesDefeated: 2, goldEarned: 25, blackouts: 1, componentsGained: { hide: 1, scrap: 3 } });
    const s = addToWalkReport(addToWalkReport(initialState(), a, MORNING), b, NOON);
    expect(s.walkReport).toEqual({
      steps: 5000,
      fromFloor: 2,
      toFloor: 1,
      deepestFloor: 4,
      floorsCleared: 2,
      enemiesDefeated: 6,
      goldEarned: 55,
      itemsFound: [],
      chestsOpened: 0,
      itemsSold: 0,
      saleGold: 0,
      componentsGained: { hide: 3, scrap: 3 },
      setsCompleted: [],
      logbookWritten: [], homestonesEarned: 0,
      blackouts: 1,
      since: MORNING,
    });
  });

  it('keeps the deepest floor of the earlier walk if it was deeper', () => {
    expect(mergeReports(walk({ deepestFloor: 9 }), walk({ deepestFloor: 4 })).deepestFloor).toBe(9);
  });

  it('ignores a walk with no steps', () => {
    const start = initialState();
    expect(addToWalkReport(start, walk({ steps: 0 }), MORNING)).toBe(start);
    const withCard = addToWalkReport(start, walk({ steps: 10 }), MORNING);
    expect(addToWalkReport(withCard, walk({ steps: 0 }), NOON)).toBe(withCard);
  });

  it('clears on Got it, and the next walk starts a new card', () => {
    const withCard = addToWalkReport(initialState(), walk({ steps: 3000 }), MORNING);
    const dismissed = dismissWalkReport(withCard);
    expect(dismissed.walkReport).toBeNull();
    expect(addToWalkReport(dismissed, walk({ steps: 500 }), NOON).walkReport).toMatchObject({ steps: 500, since: NOON });
  });

  it('clears on prestige', () => {
    const s = addToWalkReport({ ...initialState(), deepestFloor: 10 }, walk({ steps: 3000 }), MORNING);
    expect(prestige(s).walkReport).toBeNull();
  });

  it('is not cleared by a prestige that is not unlocked', () => {
    const s = addToWalkReport(initialState(), walk({ steps: 3000 }), MORNING);
    expect(prestige(s).walkReport).not.toBeNull();
  });
});

describe('reached-biome line', () => {
  const base = {
    steps: 1000, fromFloor: 18, toFloor: 1, deepestFloor: 22, floorsCleared: 4, enemiesDefeated: 10, goldEarned: 5, blackouts: 1,
    itemsFound: [], chestsOpened: 0, itemsSold: 0, saleGold: 0, componentsGained: {}, setsCompleted: [], logbookWritten: [], homestonesEarned: 0,
  };

  it('names a later biome reached, even after a blackout', () => {
    expect(reachedBiomeLine(base)).toBe('Reached the Sunken Crypt');
  });

  it('names nothing when the walk stays in one biome', () => {
    expect(reachedBiomeLine({ ...base, fromFloor: 12, deepestFloor: 19 })).toBeNull();
    expect(reachedBiomeLine({ ...base, fromFloor: 3, deepestFloor: 3 })).toBeNull();
  });

  it('drops the capital "The"', () => {
    expect(reachedBiomeLine({ ...base, fromFloor: 40, deepestFloor: 41 })).toBe('Reached the Abyss');
  });

  it('counts a repeated biome on a later lap', () => {
    expect(reachedBiomeLine({ ...base, fromFloor: 50, deepestFloor: 51 })).toBe('Reached the Cellar II');
  });

  it('adds up across cards: from is the first walk, deepest the highest', () => {
    const a = { ...base, fromFloor: 18, deepestFloor: 20 };
    const c = { ...base, fromFloor: 20, deepestFloor: 21 };
    expect(reachedBiomeLine(a)).toBeNull();
    expect(reachedBiomeLine(mergeReports(a, c))).toBe('Reached the Sunken Crypt');
  });
});
