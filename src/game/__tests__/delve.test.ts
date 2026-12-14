import { DEFAULT_BALANCE, type Balance } from '../balance';
import { applySteps } from '../delve';
import { deserialize, initialState, serialize } from '../state';
import type { GameState } from '../types';

/** Tiny dungeon with round numbers: floors of 100, one enemy at the halfway mark. */
const TEST: Balance = {
  ...DEFAULT_BALANCE,
  // No drops: these tests are about walking and fighting bare-handed.
  gear: { ...DEFAULT_BALANCE.gear, dropChance: 0, loot: {}, chestChance: 0 },
  heroAttack: 5,
  heroHp: 20,
  heroSpeed: 1,
  floorBaseLength: 100,
  floorLengthGrowth: 1,
  enemyPositions: [0.5],
  enemyBaseHp: 10,
  enemyHpGrowth: 1,
  enemyBaseAttack: 3,
  enemyAttackGrowth: 1,
  enemyBaseGold: 7,
  enemyGoldGrowth: 1,
  enemyTypes: { grunt: { name: 'Grunt', hp: 1, attack: 1, gold: 1, swing: 1 } },
  biomes: [{ id: 'test', name: 'Test', roster: [['grunt']] }],
};

const fresh = () => initialState(TEST);

/** Reference implementation: resolve one step at a time. */
function stepByStep(state: GameState, steps: number, b: Balance) {
  let s = state;
  let gold = 0;
  let blackouts = 0;
  for (let i = 0; i < steps; i++) {
    const r = applySteps(s, 1, b);
    s = r.state;
    gold += r.report.goldEarned;
    blackouts += r.report.blackouts;
  }
  return { s, gold, blackouts };
}

/** One slow enemy at the halfway mark: 30 HP, hits for 14 every 4th tick of the fight. */
const SLOW: Balance = {
  ...TEST,
  heroHp: 100,
  enemyBaseHp: 30,
  enemyBaseAttack: 14,
  enemyTypes: { ogre: { name: 'Ogre', hp: 1, attack: 1, gold: 1, swing: 4 } },
  biomes: [{ id: 'test', name: 'Test', roster: [['ogre']] }],
};
/** The hero at the slow enemy's spot, fight not started. */
const atSlow = () => applySteps(initialState(SLOW), 50, SLOW).state;

describe('swing timers', () => {
  it('trades blows every tick when both swing every tick', () => {
    const b: Balance = { ...TEST, heroHp: 100, enemyBaseAttack: 2 };
    const start = applySteps(initialState(b), 50, b).state;
    const { state } = applySteps(start, 1, b);
    expect(state.enemyHp).toBe(5);
    expect(state.hp).toBe(98);
  });

  it('a slow enemy swings on the 4th tick of the fight', () => {
    const three = applySteps(atSlow(), 3, SLOW).state;
    expect(three).toMatchObject({ enemyHp: 15, hp: 100, fightTicks: 3 });
    const four = applySteps(three, 1, SLOW).state;
    expect(four).toMatchObject({ enemyHp: 10, hp: 86, fightTicks: 4 });
  });

  it('keeps the timer across syncs (and a save) so a split fight plays out as one', () => {
    const three = deserialize(serialize(applySteps(atSlow(), 3, SLOW).state));
    expect(applySteps(three, 1, SLOW).state).toEqual(applySteps(atSlow(), 4, SLOW).state);
  });

  it('a strong hero kills a slow enemy before it swings', () => {
    const strong = { ...atSlow(), upgrades: { attack: 10, hp: 0, speed: 0 } }; // Attack 20
    const { state, report } = applySteps(strong, 2, SLOW);
    expect(report.enemiesDefeated).toBe(1);
    expect(state.hp).toBe(100);
    expect(state.fightTicks).toBe(0);
  });

  it('the hero swings every N ticks with a slower hero swing', () => {
    const b: Balance = { ...SLOW, heroSwing: 2 };
    const start = applySteps(initialState(b), 50, b).state;
    expect(applySteps(start, 1, b).state.enemyHp).toBe(30);
    expect(applySteps(start, 2, b).state.enemyHp).toBe(25);
  });

  it('mutual knockout on a shared swing tick: gold first, then blackout', () => {
    const start = { ...atSlow(), enemyHp: 5, hp: 14, fightTicks: 3 };
    const { state, report } = applySteps(start, 1, SLOW);
    expect(report).toMatchObject({ enemiesDefeated: 1, blackouts: 1, goldEarned: 7 });
    expect(state).toMatchObject({ floor: 1, distance: 0, hp: 100, fightTicks: 0, enemyHp: null });
  });

  it('a blackout resets the swing timer', () => {
    const start = { ...atSlow(), hp: 14 };
    const { state, report } = applySteps(start, 4, SLOW);
    expect(report.blackouts).toBe(1);
    expect(state.fightTicks).toBe(0);
  });

  it('matches resolving steps one at a time with slow enemies and a slow hero', () => {
    for (const b of [SLOW, { ...SLOW, heroSwing: 3 }, { ...SLOW, enemyTypes: { ogre: { ...SLOW.enemyTypes.ogre, swing: 3 } }, heroHp: 60 }]) {
      for (const steps of [1, 3, 4, 53, 55, 160, 777, 2500]) {
        const bulk = applySteps(initialState(b), steps, b);
        const single = stepByStep(initialState(b), steps, b);
        expect(bulk.state).toEqual(single.s);
        expect(bulk.report.blackouts).toBe(single.blackouts);
      }
    }
  });
});

describe('applySteps', () => {
  it('walks forward by Speed per step', () => {
    const { state, report } = applySteps(fresh(), 30, TEST);
    expect(state.distance).toBe(30);
    expect(state.enemyHp).toBeNull();
    expect(state.totalSteps).toBe(30);
    expect(report.steps).toBe(30);
  });

  it('applies Speed to distance', () => {
    const start = { ...fresh(), upgrades: { attack: 0, hp: 0, speed: 2 } };
    const { state } = applySteps(start, 10, TEST);
    expect(state.distance).toBeCloseTo(10 * 1.29 ** 2);
  });

  it('stops at an enemy and starts a fight', () => {
    const { state } = applySteps(fresh(), 50, TEST);
    expect(state.distance).toBe(50);
    expect(state.enemyHp).toBe(10);
  });

  it('spends steps on combat instead of walking while fighting', () => {
    const { state } = applySteps(fresh(), 51, TEST);
    expect(state.distance).toBe(50);
    expect(state.enemyHp).toBe(5);
    expect(state.hp).toBe(17);
  });

  it('pays gold and walks on after a win', () => {
    const { state, report } = applySteps(fresh(), 55, TEST);
    // 50 walking, 2 fighting, 3 walking.
    expect(state.enemyHp).toBeNull();
    expect(state.distance).toBe(53);
    expect(state.gold).toBe(7);
    expect(state.hp).toBe(14);
    expect(report).toMatchObject({ enemiesDefeated: 1, goldEarned: 7, blackouts: 0 });
  });

  it('clears a floor and keeps HP (no healing)', () => {
    const { state, report } = applySteps(fresh(), 102, TEST);
    expect(state.floor).toBe(2);
    expect(state.distance).toBe(0);
    expect(state.nextEnemy).toBe(0);
    expect(state.hp).toBe(14);
    expect(state.deepestFloor).toBe(2);
    expect(report).toMatchObject({ floorsCleared: 1, fromFloor: 1, toFloor: 2, deepestFloor: 2 });
  });

  it('blacks out at 0 HP: back to floor 1, full HP, gold kept', () => {
    // 20 HP, 3 damage per round, 2 rounds per enemy → 6 HP per floor. Dies on floor 4.
    const { state, report } = applySteps(fresh(), 400, TEST);
    expect(report.blackouts).toBe(1);
    expect(report.deepestFloor).toBe(4);
    expect(state.deepestFloor).toBe(4);
    expect(state.records.blackouts).toBe(1);
    expect(state.gold).toBe(report.goldEarned);
    expect(state.upgrades).toEqual(fresh().upgrades);
    // After the blackout the remaining steps carry on from floor 1.
    expect(state.floor).toBeLessThan(4);
  });

  it('gives the gold when hero and enemy fall on the same step, then blacks out', () => {
    const start = { ...fresh(), distance: 50, enemyHp: 5, hp: 3 };
    const { state, report } = applySteps(start, 1, TEST);
    expect(report).toMatchObject({ enemiesDefeated: 1, goldEarned: 7, blackouts: 1 });
    expect(state.gold).toBe(7);
    expect(state.floor).toBe(1);
    expect(state.distance).toBe(0);
    expect(state.hp).toBe(20);
    expect(state.enemyHp).toBeNull();
  });

  it('matches resolving steps one at a time', () => {
    for (const steps of [1, 49, 50, 51, 160, 333, 1234]) {
      const bulk = applySteps(fresh(), steps, TEST);
      const single = stepByStep(fresh(), steps, TEST);
      expect(bulk.state).toEqual(single.s);
      expect(bulk.report.goldEarned).toBe(single.gold);
      expect(bulk.report.blackouts).toBe(single.blackouts);
    }
  });

  it('matches one-at-a-time with the real balance too', () => {
    const bulk = applySteps(initialState(), 4000);
    const single = stepByStep(initialState(), 4000, DEFAULT_BALANCE);
    expect(bulk.state).toEqual(single.s);
    // And with a stronger hero that reaches the Ogre floors.
    const strong = { ...initialState(), upgrades: { attack: 8, hp: 8, speed: 6 } };
    // Fractional Speed adds up in a different order, so distance may differ in the last bit.
    const a = applySteps(strong, 20_000).state;
    const c = stepByStep(strong, 20_000, DEFAULT_BALANCE).s;
    expect(a.deepestFloor).toBeGreaterThanOrEqual(3);
    expect(a.distance).toBeCloseTo(c.distance, 6);
    expect({ ...a, distance: 0 }).toEqual({ ...c, distance: 0 });
  });

  it.each([0, -50, NaN, Infinity])('ignores invalid step count %p', (steps) => {
    const start = fresh();
    const { state, report } = applySteps(start, steps, TEST);
    expect(state).toEqual(start);
    expect(report.steps).toBe(0);
  });

  it('does not mutate the input state', () => {
    const start = initialState();
    const copy = structuredClone(start);
    applySteps(start, 10_000);
    expect(start).toEqual(copy);
  });

  it('handles a month of steps quickly', () => {
    const t = Date.now();
    const { state } = applySteps(initialState(), 1_000_000);
    expect(state.totalSteps).toBe(1_000_000);
    expect(Date.now() - t).toBeLessThan(1000);
  });
});
