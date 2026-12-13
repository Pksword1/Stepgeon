/**
 * Compare balance variants across 3,500 / 7,000 / 12,000-step walkers and 5 seeds:
 * `npm run sweep -- '{"steeper":{"enemyHpGrowth":1.3}}'`
 *
 * Prints the 45-day first-week numbers, then a 90-day block with one column per
 * long-run pacing target (openspec/specs/pacing/spec.md). `--short` skips the 90-day block.
 */
import {
  DEFAULT_BALANCE,
  depthPerRun,
  longestRecordGap,
  simulate,
  type Balance,
  type BuyPolicy,
  type SimSummary,
} from '../src/game';

const walkers = [3500, 7000, 12000];
const seeds = [1, 2, 3, 4, 5];
const LONG_DAYS = 90;
const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN);
const fmt = (n: number | null, digits = 1) => (n === null || Number.isNaN(n) ? '-' : n.toFixed(digits));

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

/** First day the hero stood on floor `floor` (any run), or null. */
const milestoneDay = (sim: SimSummary, floor: number) => sim.days.find((d) => d.deepestFloor >= floor)?.day ?? null;

/** Average milestone day over seeds, or null if any seed misses it. */
function avgMilestone(sims: SimSummary[], floor: number): number | null {
  const days = sims.map((s) => milestoneDay(s, floor));
  return days.some((d) => d === null) ? null : avg(days as number[]);
}

export function evaluateLong(b: Balance, days = LONG_DAYS) {
  const byWalker = walkers.map((meanSteps) => {
    const sims = seeds.map((seed) => simulate({ days, meanSteps, seed, balance: b }));
    const gaps = sims.map((s) => longestRecordGap(s.recordDays, 15, days));
    const depth = sims.map((s) => depthPerRun(s.runDepths)).filter((d): d is number => d !== null);
    // Shortest climb back that ends by day 60, in days of this walker's average steps; worst seed.
    const climbs = sims
      .map((s) => s.climbs.filter((c) => c.unlockDay <= 60).map((c) => c.steps / meanSteps))
      .filter((c) => c.length > 0)
      .map((c) => Math.min(...c));
    const dead = avg(sims.map((s) => s.deadSteps / s.totalSteps));
    const snap = (day: number) => {
      const snaps = sims.map((s) => s.snapshots.find((x) => x.day === day)).filter((x) => x !== undefined);
      const backs = snaps.map((x) => x.walkBack);
      return {
        walkBack: backs.length && backs.every((v) => v !== null) ? avg(backs as number[]) : null,
        failed: backs.filter((v) => v === null).length,
        firstEnemy: avg(snaps.map((x) => x.firstEnemySteps)),
      };
    };
    return {
      meanSteps,
      sims,
      gap: Math.max(...gaps),
      gapRange: `${Math.min(...gaps)}-${Math.max(...gaps)}`,
      depth: depth.length ? avg(depth) : null,
      climb: climbs.length ? Math.min(...climbs) : null,
      dead,
      snaps: [30, 60, 90].map(snap),
    };
  });

  const slow = byWalker[0].sims;
  const fast = byWalker[2].sims;
  const milestones = [
    { name: 'first10', slow: avg(slow.map((s) => s.unlockDays[0] ?? NaN)), fast: avg(fast.map((s) => s.unlockDays[0] ?? NaN)) },
    { name: 'floor15', slow: avgMilestone(slow, 15), fast: avgMilestone(fast, 15) },
    { name: 'floor20', slow: avgMilestone(slow, 20), fast: avgMilestone(fast, 20) },
  ].filter((m) => m.slow !== null && m.fast !== null && !Number.isNaN(m.slow) && !Number.isNaN(m.fast));
  const spread = milestones.map((m) => ({ ...m, ratio: (m.slow as number) / (m.fast as number) }));

  const policies: BuyPolicy[] = ['cheapest', 'no-attack', 'no-hp', 'no-speed'];
  const first10 = (policy: BuyPolicy) => {
    const firsts = seeds.map((seed) => simulate({ days, meanSteps: 7000, seed, balance: b, buyPolicy: policy }).unlockDays[0]);
    return { reached: firsts.every((d) => d !== undefined), day: avg(firsts.map((d) => d ?? days + 1)) };
  };
  const policyFirst10 = Object.fromEntries(policies.map((p) => [p, first10(p)])) as Record<BuyPolicy, { reached: boolean; day: number }>;

  return { byWalker, spread, policyFirst10 };
}

const mark = (ok: boolean | null) => (ok === null ? ' ' : ok ? '✓' : '✗');

function printLong(b: Balance) {
  const { byWalker, spread, policyFirst10 } = evaluateLong(b);
  console.log(`  -- ${LONG_DAYS} days (targets for 7,000 steps unless noted; ✓/✗ = meets the pacing spec)`);
  for (const w of byWalker) {
    const t = w.meanSteps;
    const gapLimit = t === 3500 ? 10 : t === 7000 ? 7 : null;
    const depthLimit = t === 3500 ? 0.7 : t === 7000 ? 1 : null;
    const s = w.snaps;
    const backs = s.map((x) => (x.walkBack === null ? `x${x.failed}` : x.walkBack.toFixed(0))).join('/');
    const enemy = s.map((x) => fmt(x.firstEnemy, 0)).join('/');
    const backOk =
      t === 7000 && s[1].walkBack !== null && s[0].walkBack !== null && s[2].walkBack !== null
        ? s[1].walkBack <= 1000 && s[2].walkBack < s[0].walkBack
        : t === 7000
          ? false
          : null;
    console.log(
      `  ${t}: gap ${w.gap}d (${w.gapRange})${mark(gapLimit === null ? null : w.gap <= gapLimit)}` +
        ` depth/run ${fmt(w.depth, 2)}${mark(depthLimit === null || w.depth === null ? null : w.depth >= depthLimit)}` +
        ` climb ${fmt(w.climb, 2)}d${mark(t === 7000 ? w.climb !== null && w.climb >= 1 : null)}` +
        ` dead ${(w.dead * 100).toFixed(0)}%${mark(t === 7000 ? w.dead <= 0.4 : null)}` +
        ` walkback d30/60/90 ${backs}${mark(backOk)}` +
        ` enemy1 ${enemy} steps`,
    );
  }
  const worst = spread.reduce((a, m) => Math.max(a, m.ratio), 0);
  console.log(
    `  spread 3500/12000: ${spread.map((m) => `${m.name} ${fmt(m.slow as number)}/${fmt(m.fast as number)}d = ${m.ratio.toFixed(2)}x`).join(', ')}${mark(spread.length ? worst <= 3 : null)}`,
  );
  const base = policyFirst10.cheapest.day;
  const skips = (['no-attack', 'no-hp', 'no-speed'] as const).map((p) => {
    const r = policyFirst10[p];
    const ratio = r.day / base;
    return `${p} d${r.reached ? '' : '>'}${fmt(r.day)} (${ratio.toFixed(2)}x)${mark(ratio >= 1.2)}`;
  });
  console.log(`  every stat (7000, first10): cheapest d${fmt(base)}, ${skips.join(', ')}`);
}

const args: string[] = process.argv.slice(2);
const short = args.includes('--short');
const json = args.find((a) => !a.startsWith('--'));
const variants: Record<string, Partial<Balance>> = JSON.parse(json ?? '{"live":{}}');
for (const [name, v] of Object.entries(variants)) {
  const b = { ...DEFAULT_BALANCE, ...v, permanentBonus: { ...DEFAULT_BALANCE.permanentBonus, ...(v.permanentBonus ?? {}) } };
  console.log(`== ${name}`);
  for (const r of evaluate(b)) console.log(`  ${r.meanSteps}: first10 d${r.first} cycle2 ${r.c2}d cycle3 ${r.c3}d prestiges ${r.cycles} blackout d${r.blk} deepest ${r.deep} reward ${r.reward}`);
  if (!short) printLong(b);
}
