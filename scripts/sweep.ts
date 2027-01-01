/**
 * Compare balance variants across 3,500 / 7,000 / 12,000-step walkers and 5 seeds:
 * `npm run sweep -- '{"steeper":{"enemyHpGrowth":1.3}}'`
 *
 * Prints the 45-day first-week numbers, then a 90-day block with one column per
 * long-run pacing target (openspec/specs/pacing/spec.md), and how far armor fully blocks.
 * Every variant also gets 20-seed second-climb and record-gap lines for the 7,000-step walker.
 * `--short` skips the 90-day block.
 */
import {
  armorReach,
  biomeName,
  creatureIds,
  itemEntryCount,
  placeIds,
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
    const lucky = avg(sims.map((s) => s.firstWeekItemOpenRate));
    const items = avg(sims.map((s) => s.firstWeekItems));
    const chests = avg(sims.map((s) => s.firstWeekChests));
    const sold = avg(sims.map((s) => s.firstWeekSold));
    const crafted = avg(sims.map((s) => s.firstWeekCrafted));
    const set2 = avg(sims.map((s) => s.firstWeekSet2Share));
    const set3 = avg(sims.map((s) => s.firstWeekSet3Share));
    const blk = avg(sims.map((s) => s.firstBlackoutDay ?? 99));
    // Day each biome block after the first is first reached (average of the seeds that reach it, and how many do).
    const blocks = Math.max(...sims.map((s) => s.biomeDays.length));
    const biomes = Array.from({ length: Math.max(0, blocks - 1) }, (_, i) => {
      const reached = sims.map((s) => s.biomeDays[i + 1]).filter((d): d is number => d !== undefined);
      const name = biomeName(1 + (i + 1) * b.floorsPerBiome, b);
      return `${name} d${avg(reached).toFixed(1)}${reached.length < sims.length ? ` (${reached.length}/${sims.length})` : ''}`;
    }).join(', ');
    return { meanSteps, first: first.toFixed(1), c2: c2.toFixed(1), c3: c3.toFixed(1), cycles: cycles.toFixed(1), reward: reward.toFixed(2), lucky: lucky.toFixed(2), items: items.toFixed(1), chests: chests.toFixed(1), sold: sold.toFixed(1), crafted: crafted.toFixed(1), set2: set2.toFixed(2), set3: set3.toFixed(2), blk: blk.toFixed(1), biomes, deep: avg(sims.map((s) => s.final.records.deepestFloor)).toFixed(0) };
  });
}

export function evaluateLong(b: Balance, days = LONG_DAYS) {
  const byWalker = walkers.map((meanSteps) => {
    const sims = seeds.map((seed) => simulate({ days, meanSteps, seed, balance: b }));
    const gaps = sims.map((s) => longestRecordGap(s.recordDays, 15, days));
    const depth = sims.map((s) => depthPerRun(s.runDepths)).filter((d): d is number => d !== null);
    // Shortest climb back to the previous run's deepest floor that ends by day 60, in days of this walker's average steps; worst seed.
    const climbs = sims
      .map((s) => s.climbs.filter((c) => c.reachDay <= 60).map((c) => c.steps / meanSteps))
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

  const policies: BuyPolicy[] = ['cheapest', 'no-attack', 'no-hp', 'no-speed'];
  // Over 20 seeds: first floor 10 is a whole day, so 5 seeds are too jumpy to judge a ratio. 45 days are plenty to reach it.
  const first10 = (policy: BuyPolicy) => {
    const firsts = climbSeeds.map((seed) => simulate({ days: Math.min(days, 45), meanSteps: 7000, seed, balance: b, buyPolicy: policy }).unlockDays[0]);
    return { reached: firsts.every((d) => d !== undefined), day: avg(firsts.map((d) => d ?? Math.min(days, 45) + 1)) };
  };
  const policyFirst10 = Object.fromEntries(policies.map((p) => [p, first10(p)])) as Record<BuyPolicy, { reached: boolean; day: number }>;

  return { byWalker, policyFirst10 };
}

/** Seeds for the second-climb target: cycles are whole days, so 5 seeds are too jumpy to judge it. */
const CLIMB_SEEDS = 20;
const climbSeeds = Array.from({ length: CLIMB_SEEDS }, (_, i) => i + 1);

/** The 7,000-step second climb over CLIMB_SEEDS seeds: cycle2 days / first10 days (pacing spec: 0.5-0.7). */
export function secondClimb(b: Balance, days = 45) {
  const sims = Array.from({ length: CLIMB_SEEDS }, (_, i) => simulate({ days, meanSteps: 7000, seed: i + 1, balance: b }));
  const first = avg(sims.map((s) => s.unlockDays[0] ?? days + 1));
  const c2 = avg(sims.filter((s) => s.unlockDays[1]).map((s) => s.unlockDays[1] - s.prestigeDays[0]));
  return { first, c2, ratio: c2 / first };
}

/** Pacing spec: the longest wait for a new record, in days, on at least 18 of 20 seeds. */
const GAP_LIMIT = 24;

/** The 7,000-step walker over CLIMB_SEEDS seeds: longest record gaps, and the average lifetime deepest floor on days 30 and 90. */
export function longRun20(b: Balance, days = LONG_DAYS): { gaps: number[]; floor30: number; floor90: number } {
  const sims = climbSeeds.map((seed) => simulate({ days, meanSteps: 7000, seed, balance: b }));
  const floor = (day: number) => avg(sims.map((s) => s.days[day - 1].record));
  return { gaps: sims.map((s) => longestRecordGap(s.recordDays, 15, days)), floor30: floor(30), floor90: floor(90) };
}

const mark = (ok: boolean | null) => (ok === null ? ' ' : ok ? '✓' : '✗');

function printLong(b: Balance) {
  const { byWalker, policyFirst10 } = evaluateLong(b);
  console.log(`  -- ${LONG_DAYS} days (targets for 7,000 steps unless noted; ✓/✗ = meets the pacing spec)`);
  for (const w of byWalker) {
    const t = w.meanSteps;
    // The 7,000-step gap is judged over 20 seeds (line below); the 3,500-step gap is a recorded baseline, not judged.
    const gapLimit = null;
    const gapNote = t === 3500 ? ` (baseline)` : t === 7000 ? ' (judged over 20 seeds below)' : '';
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
      `  ${t}: gap ${w.gap}d (${w.gapRange})${mark(gapLimit === null ? null : w.gap <= gapLimit)}${gapNote}` +
        ` depth/run ${fmt(w.depth, 2)}${mark(depthLimit === null || w.depth === null ? null : w.depth >= depthLimit)}` +
        ` climb ${fmt(w.climb, 2)}d${mark(t === 7000 ? w.climb !== null && w.climb >= 1 : null)}` +
        ` dead ${(w.dead * 100).toFixed(0)}%${mark(t === 7000 ? w.dead <= 0.4 : null)}` +
        ` walkback d30/60/90 ${backs}${mark(backOk)}` +
        ` enemy1 ${enemy} steps`,
    );
    const lbAt = (day: number) => [0, 1, 2].map((k) => avg(w.sims.map((x) => x.days[day - 1]?.logbook[k] ?? 0)));
    const lb = (day: number) => lbAt(day).map((n) => n.toFixed(1)).join('/');
    // Pacing spec: the logbook is a long chase (7,000: a creature and a place by day 7, not complete by day 30; 3,500: a creature by day 7).
    const [c7, p7] = lbAt(7);
    const full = [creatureIds(b).length, placeIds(b).length, itemEntryCount(b)];
    const notDone30 = w.sims.every((x) => (x.days[29]?.logbook ?? [0, 0, 0]).some((n, k) => n < full[k]));
    const lbOk = t === 7000 ? c7 >= 1 && p7 >= 1 && notDone30 : t === 3500 ? c7 >= 1 : null;
    // Hometown: the average day each building went up (and how many seeds got it), potions drunk, steps with one running, Homestones left.
    const nth = (id: string, k: number) => w.sims.map((x) => x.townDays.filter((d) => d.id === id)[k]?.day).filter((d): d is number => d !== undefined);
    const up = (['farm:0', 'stove:0', 'plot:0', 'plot:1'] as const).map((key) => {
      const [id, k] = key.split(':');
      const on = nth(id, Number(k));
      return `${id === 'plot' ? `plot ${Number(k) + 2}` : id} d${fmt(avg(on))}${on.length < w.sims.length ? ` (${on.length}/${w.sims.length})` : ''}`;
    });
    console.log(
      `        town: ${up.join(', ')}; potions drunk ${avg(w.sims.map((x) => x.potionsDrunk)).toFixed(0)}, ` +
        `running ${(avg(w.sims.map((x) => x.potionSteps / x.totalSteps)) * 100).toFixed(0)}% of steps, Homestones left ${avg(w.sims.map((x) => x.final.hometown.homestones)).toFixed(0)}`,
    );
    console.log(`        logbook creatures/places/items: d7 ${lb(7)}, d30 ${lb(30)}, d45 ${lb(45)}, d90 ${lb(90)}${mark(lbOk)}`);
  }
  const base = policyFirst10.cheapest.day;
  const skips = (['no-attack', 'no-hp', 'no-speed'] as const).map((p) => {
    const r = policyFirst10[p];
    const ratio = r.day / base;
    return `${p} d${r.reached ? '' : '>'}${fmt(r.day)} (${ratio.toFixed(2)}x)${mark(ratio >= 1.15)}`;
  });
  const { gaps, floor30, floor90 } = longRun20(b);
  const within = gaps.filter((g) => g <= GAP_LIMIT).length;
  console.log(
    `  record gap (7000, ${CLIMB_SEEDS} seeds): ${within}/${CLIMB_SEEDS} seeds at ${GAP_LIMIT} days or less, mean ${fmt(avg(gaps), 2)}, worst ${Math.max(...gaps)}${mark(within >= 18)}`,
  );
  console.log(
    `  depth (7000, ${CLIMB_SEEDS} seeds): day 30 floor ${fmt(floor30)}${mark(floor30 >= 19 && floor30 <= 25)}, day 90 floor ${fmt(floor90)}${mark(floor90 >= 32 && floor90 <= 42)}`,
  );
  console.log(`  every stat (7000, first10, ${CLIMB_SEEDS} seeds): cheapest d${fmt(base)}, ${skips.join(', ')}`);
  const reach = armorReach(b); // a full Epic set of each floor's tier
  const widest = reach.reduce((a, r) => (r.blockedTo - r.floor > a.blockedTo - a.floor ? r : a));
  const margin = widest.blockedTo - widest.floor;
  const sample = [10, 20, 30, 40].flatMap((f) => reach.filter((r) => r.floor === f));
  console.log(
    `  armor reach (Epic sets): widest +${margin} (floor ${widest.floor}, armor ${widest.armor}, blocks to ${widest.blockedTo})${mark(margin <= 2)}; ` +
      sample.map((r) => `floor ${r.floor} blocks to ${r.blockedTo}`).join(', '),
  );
}

const args: string[] = process.argv.slice(2);
const short = args.includes('--short');
const json = args.find((a) => !a.startsWith('--'));
const variants: Record<string, Partial<Balance>> = JSON.parse(json ?? '{"live":{}}');
for (const [name, v] of Object.entries(variants)) {
  const b = {
    ...DEFAULT_BALANCE,
    ...v,
    permanentBonus: { ...DEFAULT_BALANCE.permanentBonus, ...(v.permanentBonus ?? {}) },
    legacy: { ...DEFAULT_BALANCE.legacy, ...(v.legacy ?? {}) },
    gear: { ...DEFAULT_BALANCE.gear, ...(v.gear ?? {}) },
    headStart: { ...DEFAULT_BALANCE.headStart, ...(v.headStart ?? {}) },
    logbook: { ...DEFAULT_BALANCE.logbook, ...(v.logbook ?? {}) },
    hometown: { ...DEFAULT_BALANCE.hometown, ...(v.hometown ?? {}) },
  };
  console.log(`== ${name} (prestige on the hint: ${b.prestigeHintSteps.toLocaleString('en-US')} steps with no new deepest floor)`);
  const rows = evaluate(b);
  for (const r of rows) console.log(`  ${r.meanSteps}: first10 d${r.first} cycle2 ${r.c2}d cycle3 ${r.c3}d prestiges ${r.cycles} blackout d${r.blk} deepest ${r.deep} reward ${r.reward} week1 items ${r.items} (opens with an item ${r.lucky}) chests ${r.chests} sold ${r.sold} crafted ${r.crafted} set 2pc/3pc ${r.set2}/${r.set3}`);
  for (const r of rows) console.log(`  ${r.meanSteps} biomes: ${r.biomes || 'Cellar only'}`);
  const climb = secondClimb(b);
  console.log(
    `  second climb (7000, ${CLIMB_SEEDS} seeds): first10 d${fmt(climb.first, 2)} cycle2 ${fmt(climb.c2, 2)}d ratio ${fmt(climb.ratio, 2)}${mark(climb.ratio >= 0.5 && climb.ratio <= 0.7)}`,
  );
  if (!short) printLong(b);
}
