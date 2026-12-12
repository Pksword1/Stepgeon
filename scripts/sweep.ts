/**
 * Compare balance variants across 3,500 / 7,000 / 12,000-step walkers and 5 seeds (45 days):
 * `npm run sweep -- '{"steeper":{"enemyHpGrowth":1.3}}'`
 */
import { DEFAULT_BALANCE, simulate, type Balance } from '../src/game';

const walkers = [3500, 7000, 12000];
const seeds = [1, 2, 3, 4, 5];
const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN);

export function evaluate(b: Balance, days = 45) {
  return walkers.map((meanSteps) => {
    const sims = seeds.map((seed) => simulate({ days, meanSteps, seed, balance: b }));
    const first = avg(sims.map((s) => s.unlockDays[0] ?? days + 1));
    // Cycle length = days from a prestige to the next unlock.
    const c2 = avg(sims.filter((s) => s.unlockDays[1]).map((s) => s.unlockDays[1] - s.prestigeDays[0]));
    const c3 = avg(sims.filter((s) => s.unlockDays[2]).map((s) => s.unlockDays[2] - s.prestigeDays[1]));
    const cycles = avg(sims.map((s) => s.prestigeDays.length));
    const reward = avg(sims.map((s) => s.rewardingOpenRate));
    const blk = avg(sims.map((s) => s.firstBlackoutDay ?? 99));
    return { meanSteps, first: first.toFixed(1), c2: c2.toFixed(1), c3: c3.toFixed(1), cycles: cycles.toFixed(1), reward: reward.toFixed(2), blk: blk.toFixed(1), deep: avg(sims.map((s) => s.final.records.deepestFloor)).toFixed(0) };
  });
}

const variants: Record<string, Partial<Balance>> = JSON.parse(process.argv[2] ?? '{"live":{}}');
for (const [name, v] of Object.entries(variants)) {
  const b = { ...DEFAULT_BALANCE, ...v, permanentBonus: { ...DEFAULT_BALANCE.permanentBonus, ...(v.permanentBonus ?? {}) } };
  console.log(`== ${name}`);
  for (const r of evaluate(b)) console.log(`  ${r.meanSteps}: first10 d${r.first} cycle2 ${r.c2}d cycle3 ${r.c3}d prestiges ${r.cycles} blackout d${r.blk} deepest ${r.deep} reward ${r.reward}`);
}
