import { DEFAULT_BALANCE, type Balance } from '../balance';
import { armorReach, depthPerRun, generateDailySteps, DEFAULT_SIM_OPTIONS, longestRecordGap, simulate, walkBackSteps } from '../simulate';
import { initialState } from '../state';

describe('simulate', () => {
  it('is deterministic for a seed', () => {
    expect(simulate({ days: 10, seed: 3 })).toEqual(simulate({ days: 10, seed: 3 }));
  });

  it('generates plausible daily steps', () => {
    const days = generateDailySteps({ ...DEFAULT_SIM_OPTIONS, days: 60 });
    const mean = days.reduce((a, d) => a + d, 0) / days.length;
    expect(mean).toBeGreaterThan(4000);
    expect(mean).toBeLessThan(9000);
    expect(days.every((d) => d >= 0)).toBe(true);
  });

  it('makes the second climb to floor 10 faster than the first', () => {
    const sim = simulate({ days: 30, meanSteps: 7000 });
    expect(sim.unlockDays.length).toBeGreaterThanOrEqual(2);
    const first = sim.unlockDays[0];
    const second = sim.unlockDays[1] - sim.prestigeDays[0];
    expect(second).toBeLessThan(first);
  });

  it('meets the core pacing targets for a 7,000-step walker', () => {
    const sim = simulate({ days: 14, meanSteps: 7000 });
    expect(sim.firstBlackoutDay).not.toBeNull();
    expect(sim.firstBlackoutDay!).toBeLessThanOrEqual(2);
    expect(sim.unlockDays[0]).toBeGreaterThanOrEqual(3);
    expect(sim.unlockDays[0]).toBeLessThanOrEqual(7);
    expect(sim.rewardingOpenRate).toBeGreaterThan(0.9);
  });
});

describe('pacing measurements', () => {
  const tiny: Balance = {
    ...DEFAULT_BALANCE,
    gear: { ...DEFAULT_BALANCE.gear, dropChance: 0, loot: {}, chestChance: 0 },
    floorBaseLength: 100,
    floorLengthGrowth: 1,
    enemyPositions: [0.5],
    enemyTypes: { grunt: { name: 'Grunt', hp: 1, attack: 1, gold: 1, swing: 1 } },
    biomes: [{ id: 'test', name: 'Test', roster: [['grunt']] }],
    enemyBaseHp: 10,
    enemyHpGrowth: 1,
    enemyBaseAttack: 3,
    enemyAttackGrowth: 1,
    deepGrowth: 1,
  };

  it('gives the same game whatever the slice size (slicing only measures)', () => {
    // Distance is rounded: a partial walk adds steps × Speed in pieces, so the last digit of a float can differ.
    const strip = (s: ReturnType<typeof simulate>) => ({
      days: s.days.map(({ deadSteps: _d, ...rest }) => rest),
      final: { ...s.final, distance: Math.round(s.final.distance * 1e6) / 1e6 },
      unlock: s.unlockDays,
      prestige: s.prestigeDays,
    });
    expect(strip(simulate({ days: 20, seed: 4, sliceSteps: 50 }))).toEqual(strip(simulate({ days: 20, seed: 4, sliceSteps: 100_000 })));
  });

  it('counts the walk back exactly: walking plus fight rounds', () => {
    // Floors of 100 at Speed 1 with one 10-HP enemy at 50: Attack 5 needs 2 rounds per floor.
    const s = { ...initialState(tiny), floor: 4, deepestFloor: 4 };
    expect(walkBackSteps(s, tiny)).toBe(3 * (100 + 2));
    expect(walkBackSteps({ ...s, deepestFloor: 1, floor: 1 }, tiny)).toBe(0);
  });

  it('stops the walk back at the frontier: the step where a full-HP hero blacks out', () => {
    // 100 HP and 3 damage per round over 2 rounds = 6 HP a floor: the 17th floor's enemy lands the last hit.
    const s = { ...initialState(tiny), floor: 30, deepestFloor: 30 };
    expect(walkBackSteps(s, tiny)).toBe(16 * 102 + 50 + 2);
  });

  it('gives up on a walk back longer than the cap', () => {
    const s = { ...initialState(tiny), floor: 30, deepestFloor: 30 };
    expect(walkBackSteps(s, tiny, 500)).toBeNull();
  });

  it('finds the longest stretch with no new record', () => {
    expect(longestRecordGap([2, 16, 20, 29], 15, 30)).toBe(8);
    expect(longestRecordGap([], 15, 30)).toBe(16);
    expect(longestRecordGap([15, 16, 17], 15, 17)).toBe(0);
  });

  it('averages extra depth per run', () => {
    expect(depthPerRun([11, 12, 14])).toBe(1.5);
    expect(depthPerRun([11])).toBeNull();
  });

  it('records runs, climbs, records, dead steps and snapshots', () => {
    const sim = simulate({ days: 60, meanSteps: 7000, seed: 1 });
    expect(sim.runDepths).toHaveLength(sim.prestigeDays.length);
    expect(sim.runDepths.every((d) => d >= 10)).toBe(true);
    for (const c of sim.climbs) expect(c.reachDay).toBeGreaterThan(c.prestigeDay);
    // Each climb aims at the deepest floor of the run before it.
    sim.climbs.forEach((c) => expect(sim.runDepths).toContain(c.target));
    expect(sim.recordDays).toEqual(sim.days.filter((d) => d.newRecord).map((d) => d.day));
    expect(sim.deadSteps).toBe(sim.days.reduce((a, d) => a + d.deadSteps, 0));
    expect(sim.deadSteps).toBeGreaterThan(0);
    expect(sim.deadSteps).toBeLessThan(sim.totalSteps);
    expect(sim.snapshots.map((x) => x.day)).toEqual([30, 60]);
    expect(sim.snapshots[1].firstEnemySteps).toBeLessThanOrEqual(sim.snapshots[0].firstEnemySteps);
  });

  it('never buys the skipped stat', () => {
    for (const [policy, stat] of [['no-attack', 'attack'], ['no-hp', 'hp'], ['no-speed', 'speed']] as const) {
      const sim = simulate({ days: 20, seed: 2, buyPolicy: policy });
      expect(sim.final.upgrades[stat]).toBe(0);
    }
  });

  it('measures how far a full set of the floor tier armor fully blocks', () => {
    const reach = armorReach(DEFAULT_BALANCE, 40);
    expect(reach[0]).toEqual({ floor: 1, armor: 1, blockedTo: 3 }); // Wooden Mail stops floor 1-3 Rats (hit 1)
    expect(Math.max(...reach.map((r) => r.blockedTo - r.floor))).toBeLessThanOrEqual(2);
    const thick: Balance = {
      ...DEFAULT_BALANCE,
      gear: { ...DEFAULT_BALANCE.gear, kinds: { mail: { ...DEFAULT_BALANCE.gear.kinds.mail, armor: 50 } } },
    };
    expect(armorReach(thick, 20)[0].blockedTo).toBeGreaterThan(10);
  });

  it('counts first-week items and the walks that found one', () => {
    const sim = simulate({ days: 10, seed: 3 });
    expect(sim.firstWeekItems).toBeGreaterThan(0);
    expect(sim.firstWeekItemOpenRate).toBeGreaterThan(0);
    expect(sim.firstWeekItemOpenRate).toBeLessThanOrEqual(1);
    const dry = simulate({ days: 10, seed: 3, balance: { ...DEFAULT_BALANCE, gear: { ...DEFAULT_BALANCE.gear, dropChance: 0, loot: {}, chestChance: 0 }, logbook: { ...DEFAULT_BALANCE.logbook, chestPerPlace: 0 } } });
    expect(dry.firstWeekItems).toBe(0);
  });
});
