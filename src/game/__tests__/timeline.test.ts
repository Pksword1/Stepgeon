import { DEFAULT_BALANCE, type Balance } from '../balance';
import { applySteps, applyStepsWithTimeline } from '../delve';
import { initialState } from '../state';
import { capTimeline, timelineSteps, type Segment } from '../timeline';

/** Floors of 100, one enemy at the halfway mark (10 HP, hits for 3 every tick). Hero: Attack 5, 20 HP, Speed 1. */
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

describe('timeline', () => {
  it('records walking, a fight, more walking and the stairs, in order', () => {
    const { timeline } = applyStepsWithTimeline(initialState(TEST), 105, TEST);
    expect(timeline.fromFloor).toBe(1);
    expect(timeline.dropped).toBe(0);
    expect(timeline.segments).toEqual<Segment[]>([
      { kind: 'walk', floor: 1, steps: 50, enemyAhead: 'grunt', stepsLeft: 0 },
      { kind: 'fight', floor: 1, enemy: 'grunt', ticks: 2, startTick: 0, heroSwing: 1, enemySwing: 1, outcome: 'won' },
      { kind: 'walk', floor: 1, steps: 50, enemyAhead: null, stepsLeft: 0 },
      { kind: 'stairs', toFloor: 2 },
      { kind: 'walk', floor: 2, steps: 3, enemyAhead: 'grunt', stepsLeft: 47 },
    ]);
  });

  it('accounts for every credited step', () => {
    for (const steps of [0, 1, 49, 50, 51, 777, 2500]) {
      const { timeline } = applyStepsWithTimeline(initialState(TEST), steps, TEST);
      expect(timelineSteps(timeline.segments)).toBe(steps);
    }
  });

  it('gives exactly the same state and report as applySteps', () => {
    const b = DEFAULT_BALANCE;
    let s = initialState(b, 7);
    for (const steps of [3000, 1, 4500, 12000]) {
      const plain = applySteps(s, steps, b);
      const withTimeline = applyStepsWithTimeline(s, steps, b);
      expect(withTimeline.state).toEqual(plain.state);
      expect(withTimeline.report).toEqual(plain.report);
      s = plain.state;
    }
  });

  it('continues a fight split across two batches from its tick count', () => {
    const slow: Balance = {
      ...TEST,
      heroHp: 100,
      enemyBaseHp: 30,
      enemyBaseAttack: 14,
      enemyTypes: { ogre: { name: 'Ogre', hp: 1, attack: 1, gold: 1, swing: 4 } },
      biomes: [{ id: 'test', name: 'Test', roster: [['ogre']] }],
    };
    const first = applyStepsWithTimeline(initialState(slow), 53, slow);
    expect(first.timeline.segments.at(-1)).toMatchObject({ kind: 'fight', ticks: 3, startTick: 0, outcome: 'ongoing' });
    const second = applyStepsWithTimeline(first.state, 3, slow);
    expect(second.timeline.segments[0]).toMatchObject({
      kind: 'fight',
      enemy: 'ogre',
      ticks: 3,
      startTick: 3,
      enemySwing: 4,
      outcome: 'won',
    });
  });

  it('records a lost fight and the blackout', () => {
    const b: Balance = { ...TEST, enemyBaseHp: 1000 };
    const { timeline } = applyStepsWithTimeline(initialState(b), 60, b);
    const kinds = timeline.segments.map((s) => s.kind);
    expect(kinds).toEqual(['walk', 'fight', 'blackout', 'walk']);
    expect(timeline.segments[1]).toMatchObject({ outcome: 'lost', ticks: 7 });
  });

  it('records a mutual knockout as both, then the blackout', () => {
    // Enemy 10 HP dies to the 2nd swing; the hero (6 HP) dies to the enemy's 2nd hit of 3, on the same tick.
    const b: Balance = { ...TEST, heroHp: 6 };
    const { timeline } = applyStepsWithTimeline(initialState(b), 52, b);
    expect(timeline.segments.slice(1)).toEqual([
      expect.objectContaining({ kind: 'fight', outcome: 'both', ticks: 2 }),
      { kind: 'blackout' },
    ]);
  });

  it('keeps only the newest segments and counts the dropped ones', () => {
    const segs: Segment[] = Array.from({ length: 5 }, (_, i) => ({ kind: 'stairs', toFloor: i + 2 }));
    expect(capTimeline(1, segs, 3)).toEqual({ fromFloor: 1, dropped: 2, segments: segs.slice(2), fromEquipment: null });
    const { timeline } = applyStepsWithTimeline(initialState(TEST), 100_000, TEST);
    expect(timeline.segments).toHaveLength(200);
    expect(timeline.dropped).toBeGreaterThan(0);
  });
});

describe('capped timeline gear', () => {
  it('knows the gear worn where the kept part starts', () => {
    const sword = { weapon: 'sword:1', head: null, body: null, feet: null };
    const maul = { ...sword, weapon: 'maul:2' };
    const walk: Segment = { kind: 'walk', floor: 1, steps: 3, enemyAhead: null, stepsLeft: 1 };
    const segs: Segment[] = [walk, { kind: 'equip', item: 'sword:1', equipment: sword }, walk, { kind: 'equip', item: 'maul:2', equipment: maul }, walk];
    expect(capTimeline(1, segs, 3).fromEquipment).toEqual(sword);
    expect(capTimeline(1, segs, 1).fromEquipment).toEqual(maul);
    expect(capTimeline(1, segs, 5).fromEquipment).toBeNull();
  });

  it('a gear change takes no step', () => {
    expect(timelineSteps([{ kind: 'equip', item: 'sword:1', equipment: { weapon: 'sword:1', head: null, body: null, feet: null } }])).toBe(0);
  });
});
