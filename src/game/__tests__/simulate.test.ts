import { generateDailySteps, DEFAULT_SIM_OPTIONS, simulate } from '../simulate';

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
