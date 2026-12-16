import { DEFAULT_BALANCE, heroMaxHp, upgradeCost } from '../balance';
import { applySteps } from '../delve';
import { buyPermanent, buyPermanentMax, legacyLevelsFor, prestige, prestigeHint, prestigeHintLine, prestigeHintShort } from '../prestige';
import { deserialize, initialState, serialize } from '../state';
import type { GameState } from '../types';
import { buyUpgrade, spendAllGold, STAT_KEYS } from '../upgrades';

const withPoints = (points: number, over: Partial<GameState['prestige']['upgrades']> = {}, state: GameState = initialState()): GameState => ({
  ...state,
  prestige: { ...state.prestige, points, upgrades: { ...state.prestige.upgrades, ...over } },
});

/** A hero strong enough to clear the first floors quickly, then stall deeper down. */
const strong = (): GameState => {
  const s = { ...initialState(DEFAULT_BALANCE, 3), upgrades: { attack: 12, hp: 12, speed: 12 } };
  return { ...s, hp: heroMaxHp(s.upgrades, s.prestige.upgrades) };
};

describe('steps since the run last reached a new deepest floor', () => {
  it('counts every step while no new deepest floor is reached', () => {
    const s = { ...initialState(), deepestFloor: 30, stepsSinceDeeper: 100 };
    expect(applySteps(s, 250).state.stepsSinceDeeper).toBe(350);
  });

  it('restarts from the step that reaches a new deepest floor', () => {
    let s = strong();
    let steps = 0;
    let lastDeeper = 0;
    while (s.deepestFloor < 4) {
      const before = s.deepestFloor;
      s = applySteps(s, 1).state;
      steps += 1;
      if (s.deepestFloor > before) lastDeeper = steps;
    }
    s = applySteps(s, 7).state;
    expect(s.stepsSinceDeeper).toBe(steps + 7 - lastDeeper);
  });

  it('is the same credited in bulk or step by step, through blackouts', () => {
    let one = strong();
    let bulk = strong();
    for (const chunk of [1, 37, 400, 2000, 5000, 12_000]) {
      bulk = applySteps(bulk, chunk).state;
      for (let i = 0; i < chunk; i += 1) one = applySteps(one, 1).state;
      expect(bulk.stepsSinceDeeper).toBe(one.stepsSinceDeeper);
      expect(bulk.deepestFloor).toBe(one.deepestFloor);
    }
    expect(bulk.records.blackouts).toBeGreaterThan(0);
  });

  it('re-walking floors already reached keeps counting', () => {
    const s = { ...initialState(), deepestFloor: 6, stepsSinceDeeper: 0 };
    const after = applySteps(s, 600).state;
    expect(after.deepestFloor).toBe(6);
    expect(after.stepsSinceDeeper).toBe(600);
  });

  it('is reset by prestige', () => {
    const s = { ...initialState(), deepestFloor: 12, stepsSinceDeeper: 9000 };
    expect(prestige(s).stepsSinceDeeper).toBe(0);
  });
});

describe('prestige hint', () => {
  it('needs prestige unlocked', () => {
    expect(prestigeHint({ ...initialState(), deepestFloor: 9, stepsSinceDeeper: 8000 })).toBeNull();
  });

  it('shows from 5,000 steps with no new deepest floor', () => {
    const s = { ...initialState(), deepestFloor: 28 };
    expect(prestigeHint({ ...s, stepsSinceDeeper: 4999 })).toBeNull();
    expect(prestigeHint({ ...s, stepsSinceDeeper: 6200 })).toEqual({ steps: 6200, deepestFloor: 28, points: 1707, legacyLevels: 11 });
  });

  it('counts the Legacy levels on top of the points held and the level owned', () => {
    // From Legacy 3 the next levels cost 21, 33 and 53. A prestige on floor 14 pays 15 points.
    const s = { ...initialState(), deepestFloor: 14, stepsSinceDeeper: 5000 };
    expect(prestigeHint(withPoints(100, { legacy: 3 }, s))).toEqual({ steps: 5000, deepestFloor: 14, points: 15, legacyLevels: 1 }); // 100 buys 2, 115 buys 3
    expect(prestigeHint(withPoints(60, { legacy: 3 }, s))?.legacyLevels).toBe(0); // 60 and 75 both buy 2
  });

  it('words the card line and the button line', () => {
    const h = { steps: 6200, deepestFloor: 28, points: 1707, legacyLevels: 11 };
    expect(prestigeHintLine(h)).toBe(
      "No new deepest floor in your last 6,200 steps (this run's best: floor 28). Returning to the surface now pays 1,707 points (11 Legacy levels).",
    );
    expect(prestigeHintShort(h)).toBe('Good time: no new deepest floor in your last 6,200 steps');
    expect(prestigeHintLine({ steps: 5000, deepestFloor: 10, points: 1, legacyLevels: 0 })).toBe(
      "No new deepest floor in your last 5,000 steps (this run's best: floor 10). Returning to the surface now pays 1 point.",
    );
    expect(prestigeHintLine({ ...h, points: 2_400_000, legacyLevels: 1 })).toContain('pays 2.4M points (1 Legacy level).');
  });

  it('Legacy levels a number of points buys', () => {
    expect(legacyLevelsFor(0, 0)).toBe(0);
    expect(legacyLevelsFor(4, 0)).toBe(0);
    expect(legacyLevelsFor(5, 0)).toBe(1);
    expect(legacyLevelsFor(1694, 0)).toBe(11);
  });
});

describe('Max on a permanent upgrade', () => {
  it('buys as many Legacy levels as the points allow', () => {
    const { state, bought } = buyPermanentMax(withPoints(1694), 'legacy');
    expect(bought).toBe(11);
    expect(state.prestige.upgrades.legacy).toBe(11);
    expect(state.prestige.points).toBe(233);
  });

  it('matches buying one level at a time, HP top-up included', () => {
    const start = { ...withPoints(40), hp: 50 };
    let one = start;
    for (let i = 0; i < 20; i += 1) one = buyPermanent(one, 'vigor');
    const max = buyPermanentMax(start, 'vigor').state;
    expect(max).toEqual(one);
    expect(max.hp).toBeGreaterThan(50);
  });

  it('stops Head Start at its last level and hands out each kit', () => {
    const { state, bought } = buyPermanentMax(withPoints(100, { headStart: 1 }), 'headStart');
    expect(bought).toBe(2);
    expect(state.prestige.upgrades.headStart).toBe(3);
    expect(state.prestige.points).toBe(88);
    expect(state.equipment).toMatchObject({ head: 'helm:1', body: 'mail:1', feet: 'boots:1' });
    expect(state.components).toMatchObject({ scrap: 12, hide: 14, tusk: 4 });
  });

  it('does nothing without enough points for one level', () => {
    const s = withPoints(4);
    expect(buyPermanentMax(s, 'legacy')).toEqual({ state: s, bought: 0 });
  });
});

describe('Spend all gold', () => {
  it('buys cheapest first until nothing is affordable', () => {
    const { state, bought } = spendAllGold({ ...initialState(), gold: 500 });
    expect(bought).toBeGreaterThan(3);
    for (const k of STAT_KEYS) expect(state.gold).toBeLessThan(upgradeCost(state.upgrades[k]));
    const levels = STAT_KEYS.map((k) => state.upgrades[k]);
    expect(Math.max(...levels) - Math.min(...levels)).toBeLessThanOrEqual(1);
  });

  it('breaks ties Attack, then HP, then Speed, and tops up HP like a single buy', () => {
    const s = { ...initialState(), gold: 20 };
    const { state, bought } = spendAllGold(s);
    expect(bought).toBe(2);
    expect(state).toEqual(buyUpgrade(buyUpgrade(s, 'attack'), 'hp'));
    expect(state.upgrades).toEqual({ attack: 1, hp: 1, speed: 0 });
    expect(state.hp).toBe(heroMaxHp(state.upgrades, state.prestige.upgrades));
    expect(state.gold).toBe(0);
  });

  it('does nothing when no level is affordable', () => {
    const s = { ...initialState(), gold: 9 };
    expect(spendAllGold(s)).toEqual({ state: s, bought: 0 });
  });

  it('can leave one stat out', () => {
    const { state } = spendAllGold({ ...initialState(), gold: 500 }, DEFAULT_BALANCE, 'speed');
    expect(state.upgrades.speed).toBe(0);
  });
});

describe('save version 13', () => {
  it('keeps the count', () => {
    const s = { ...initialState(), stepsSinceDeeper: 4321 };
    expect(deserialize(serialize(s)).stepsSinceDeeper).toBe(4321);
  });

  it('loads a version 12 save with the count at 0', () => {
    const v12 = JSON.parse(serialize({ ...initialState(), gold: 42, deepestFloor: 14 }));
    v12.version = 12;
    delete v12.stepsSinceDeeper;
    const loaded = deserialize(JSON.stringify(v12));
    expect(loaded).toMatchObject({ version: 14, gold: 42, deepestFloor: 14, stepsSinceDeeper: 0 });
  });

  it('a bad count is an invalid save', () => {
    const bad = JSON.parse(serialize({ ...initialState(), gold: 42 }));
    bad.stepsSinceDeeper = -1;
    expect(deserialize(JSON.stringify(bad)).gold).toBe(0);
  });
});
