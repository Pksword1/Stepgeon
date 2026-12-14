import { biomeBlock, DEFAULT_BALANCE, enemyAttack, enemyPosition, heroSpeed, type Balance, type StatKey } from './balance';
import { craft, recipes } from './crafting';
import { floorTier, gearStats, itemId, beats, noEquipment, wornItem, wornSet, type Equipment, type Rarity } from './gear';
import { applySteps, blackout } from './delve';
import { buyPermanent, canBuyPermanent, canPrestige, nextPermanentCost, PERMANENT_KEYS, prestige } from './prestige';
import { makeRng } from './rng';
import { initialState } from './state';
import type { GameState } from './types';
import { buyUpgrade, canBuyUpgrade, nextUpgradeCost, STAT_KEYS } from './upgrades';

/**
 * Pacing simulator: plays a "typical walker" through N days so balance changes
 * can be judged by numbers instead of by feel. Pure and deterministic (seeded).
 * Run it with `npm run simulate`.
 */

/** Which gold upgrades the simulated player buys: the cheapest of all three, or never one stat. */
export type BuyPolicy = 'cheapest' | 'no-attack' | 'no-hp' | 'no-speed';

export interface SimOptions {
  days: number;
  /** Average steps on a weekday. Weekends drift by `weekendFactor`. */
  meanSteps: number;
  /** Log-normal spread of daily steps (0.3 ≈ most days within ±30%). */
  spread: number;
  weekendFactor: number;
  /** Chance of a lazy day (sick, rain, travel) at ~25% of normal steps. */
  restDayChance: number;
  /** How the day's steps split across app opens (e.g. morning, lunch, evening). */
  openSplits: number[];
  /** Prestige once unlocked and the deepest floor hasn't improved for this many days. */
  prestigeAfterStallDays: number;
  seed: number;
  balance: Balance;
  buyPolicy: BuyPolicy;
  /**
   * Steps are credited in slices of this size to see which floor each step was
   * spent on. Bulk and step-by-step give the same result, so this changes no
   * outcome, only what is measured.
   */
  sliceSteps: number;
  /** A step is "dead" when spent this many floors or more below the run's deepest floor. */
  deadFloorGap: number;
  /** Days on which to measure the walk back and the distance to floor 1's first enemy. */
  snapshotDays: number[];
}

export const DEFAULT_SIM_OPTIONS: SimOptions = {
  days: 30,
  meanSteps: 7000,
  spread: 0.3,
  weekendFactor: 0.85,
  restDayChance: 0.07,
  openSplits: [0.25, 0.35, 0.4],
  prestigeAfterStallDays: 1,
  seed: 1,
  balance: DEFAULT_BALANCE,
  buyPolicy: 'cheapest',
  sliceSteps: 50,
  deadFloorGap: 5,
  snapshotDays: [30, 60, 90],
};

export interface SimDay {
  day: number;
  steps: number;
  enemiesDefeated: number;
  goldEarned: number;
  blackouts: number;
  upgradesBought: number;
  prestiged: boolean;
  /** State at the end of the day. */
  floor: number;
  deepestFloor: number;
  levels: string;
  prestigePoints: number;
  /** A new lifetime deepest floor was reached today. */
  newRecord: boolean;
  /** Steps spent today on floors `deadFloorGap` or more below the run's deepest floor. */
  deadSteps: number;
}

/** The climb from a prestige back to the previous run's deepest floor. */
export interface SimClimb {
  prestigeDay: number;
  /** Day the climb reached `target`. */
  reachDay: number;
  /** The previous run's deepest floor. */
  target: number;
  steps: number;
}

export interface SimSnapshot {
  day: number;
  /** Steps from floor 1 back to the run's deepest floor with full HP, or null if the hero blacks out on the way. */
  walkBack: number | null;
  /** Walking steps from the start of floor 1 to its first enemy. */
  firstEnemySteps: number;
}

export interface SimSummary {
  days: SimDay[];
  /** Day each prestige cycle first reached the unlock floor (index 0 = first cycle). */
  unlockDays: number[];
  prestigeDays: number[];
  firstBlackoutDay: number | null;
  /** Share of app opens with 1,000+ steps that beat at least one enemy. */
  rewardingOpenRate: number;
  /** Share of app opens with 1,000+ steps that found at least one item (days 1-7). */
  firstWeekItemOpenRate: number;
  /** Items found (and kept), chests opened and items sold in days 1-7. */
  firstWeekItems: number;
  firstWeekChests: number;
  firstWeekSold: number;
  /** Items crafted in days 1-7. */
  firstWeekCrafted: number;
  /** Share of days 1-7 steps walked with a 2-piece set bonus, and with a 3-piece one (by the gear worn at the start of each slice). */
  firstWeekSet2Share: number;
  firstWeekSet3Share: number;
  /** Deepest floor of each finished prestige run, in order. */
  runDepths: number[];
  climbs: SimClimb[];
  snapshots: SimSnapshot[];
  /** Days on which a new lifetime deepest floor was reached. */
  recordDays: number[];
  /** Day each biome block (floors 1-10, 11-20 …) was first reached, by block index; blocks never reached are left out. */
  biomeDays: number[];
  totalSteps: number;
  deadSteps: number;
  final: GameState;
}

function gaussian(rng: () => number): number {
  const u = Math.max(rng(), 1e-12);
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rng());
}

/** Daily step counts: log-normal around the mean, lighter weekends, the odd rest day. */
export function generateDailySteps(opts: SimOptions): number[] {
  const rng = makeRng(opts.seed);
  const out: number[] = [];
  for (let d = 0; d < opts.days; d++) {
    const weekend = d % 7 === 5 || d % 7 === 6;
    let mean = opts.meanSteps * (weekend ? opts.weekendFactor : 1);
    if (rng() < opts.restDayChance) mean *= 0.25;
    const sigma = opts.spread;
    out.push(Math.max(0, Math.round(mean * Math.exp(sigma * gaussian(rng) - (sigma * sigma) / 2))));
  }
  return out;
}

const POLICY_SKIPS: Record<BuyPolicy, StatKey | null> = {
  cheapest: null,
  'no-attack': 'attack',
  'no-hp': 'hp',
  'no-speed': 'speed',
};

/** An eager player: keep buying the cheapest gold upgrade the policy allows until broke. */
function spendGold(state: GameState, b: Balance, policy: BuyPolicy = 'cheapest'): { state: GameState; bought: number } {
  const skip = POLICY_SKIPS[policy];
  let s = state;
  let bought = 0;
  for (;;) {
    const affordable = STAT_KEYS.filter((k) => k !== skip && canBuyUpgrade(s, k, b));
    if (affordable.length === 0) return { state: s, bought };
    const cheapest = affordable.reduce((a, k) => (nextUpgradeCost(s, k, b) < nextUpgradeCost(s, a, b) ? k : a));
    s = buyUpgrade(s, cheapest, b);
    bought += 1;
  }
}

/**
 * Craft every gear upgrade the components pay for: for each slot, the rarest
 * recipe of the craft tier that beats what is worn (by auto-equip's test) (or fills an empty slot),
 * until nothing more is affordable.
 */
export function craftUpgrades(state: GameState, b: Balance): { state: GameState; crafted: number } {
  let s = state;
  let crafted = 0;
  for (;;) {
    const pick = (['epic', 'rare', 'common'] as const)
      .flatMap((r) => recipes(s, r, b))
      .find((r) => {
        if (r.block !== null) return false;
        const worn = wornItem(s.equipment, r.item.slot, b);
        return !worn || beats(r.item, worn, b);
      });
    if (!pick) return { state: s, crafted };
    s = craft(s, pick.id, b);
    crafted += 1;
  }
}

function spendPoints(state: GameState, b: Balance): GameState {
  let s = state;
  for (;;) {
    const affordable = PERMANENT_KEYS.filter((k) => canBuyPermanent(s, k, b));
    if (affordable.length === 0) return s;
    const cheapest = affordable.reduce((a, k) => (nextPermanentCost(s, k, b) < nextPermanentCost(s, a, b) ? k : a));
    s = buyPermanent(s, cheapest, b);
  }
}

export function simulate(partial: Partial<SimOptions> = {}): SimSummary {
  const opts = { ...DEFAULT_SIM_OPTIONS, ...partial };
  const b = opts.balance;
  const daily = generateDailySteps(opts);
  let s = initialState(b);
  const days: SimDay[] = [];
  const unlockDays: number[] = [];
  const prestigeDays: number[] = [];
  let firstBlackoutDay: number | null = null;
  let bigOpens = 0;
  let rewardingOpens = 0;
  let weekOpens = 0;
  let weekItemOpens = 0;
  let firstWeekItems = 0;
  let firstWeekChests = 0;
  let firstWeekSold = 0;
  let firstWeekCrafted = 0;
  let weekSteps = 0;
  let weekSet2 = 0;
  let weekSet3 = 0;
  let bestThisCycle = 1;
  let stallDays = 0;
  const runDepths: number[] = [];
  const climbs: SimClimb[] = [];
  const snapshots: SimSnapshot[] = [];
  const recordDays: number[] = [];
  const biomeDays: number[] = [];
  let totalSteps = 0;
  let deadSteps = 0;
  let climbFrom: { day: number; steps: number; target: number } | null = null;
  const slice = Math.max(1, Math.floor(opts.sliceSteps));

  daily.forEach((steps, i) => {
    const day = i + 1;
    let enemiesDefeated = 0;
    let goldEarned = 0;
    let blackouts = 0;
    let upgradesBought = 0;
    let prestiged = false;
    let dayDead = 0;
    const recordBefore = s.records.deepestFloor;

    let given = 0;
    opts.openSplits.forEach((share, j) => {
      const last = j === opts.openSplits.length - 1;
      const chunk = last ? steps - given : Math.round(steps * share);
      given += chunk;
      let openKills = 0;
      let openItems = 0;
      for (let done = 0; done < chunk; ) {
        const n = Math.min(slice, chunk - done);
        if (s.floor <= s.deepestFloor - opts.deadFloorGap) dayDead += n;
        if (day <= 7) {
          weekSteps += n;
          const set = wornSet(s.equipment, b);
          if (set?.pieces === 2) weekSet2 += n;
          if (set && set.pieces >= 3) weekSet3 += n;
        }
        const { state, report } = applySteps(s, n, b);
        s = state;
        done += n;
        openKills += report.enemiesDefeated;
        openItems += report.itemsFound.length;
        if (day <= 7) {
          firstWeekChests += report.chestsOpened;
          firstWeekSold += report.itemsSold;
        }
        goldEarned += report.goldEarned;
        blackouts += report.blackouts;
        if (climbFrom) {
          climbFrom.steps += n;
          if (s.deepestFloor >= climbFrom.target) {
            climbs.push({
              prestigeDay: climbFrom.day,
              reachDay: day,
              target: climbFrom.target,
              steps: climbFrom.steps,
            });
            climbFrom = null;
          }
        }
      }
      enemiesDefeated += openKills;
      if (chunk >= 1000) {
        bigOpens += 1;
        if (openKills > 0) rewardingOpens += 1;
        if (day <= 7) {
          weekOpens += 1;
          if (openItems > 0) weekItemOpens += 1;
        }
      }
      if (day <= 7) firstWeekItems += openItems;
      if (canPrestige(s, b) && unlockDays.length === prestigeDays.length) unlockDays.push(day);
      const spent = spendGold(s, b, opts.buyPolicy);
      s = spent.state;
      upgradesBought += spent.bought;
      const crafted = craftUpgrades(s, b);
      s = crafted.state;
      if (day <= 7) firstWeekCrafted += crafted.crafted;
    });

    totalSteps += steps;
    deadSteps += dayDead;
    const newRecord = s.records.deepestFloor > recordBefore;
    if (newRecord) recordDays.push(day);
    while (biomeDays.length <= biomeBlock(s.records.deepestFloor, b)) biomeDays.push(day);
    if (opts.snapshotDays.includes(day)) snapshots.push(snapshot(s, day, b));
    if (blackouts > 0 && firstBlackoutDay === null) firstBlackoutDay = day;
    if (s.deepestFloor > bestThisCycle) {
      bestThisCycle = s.deepestFloor;
      stallDays = 0;
    } else {
      stallDays += 1;
    }
    const deepestFloor = s.deepestFloor;
    if (canPrestige(s, b) && stallDays >= opts.prestigeAfterStallDays) {
      runDepths.push(s.deepestFloor);
      const target = s.deepestFloor;
      s = spendPoints(prestige(s, b), b);
      s = spendGold(s, b, opts.buyPolicy).state;
      climbFrom = { day, steps: 0, target };
      prestigeDays.push(day);
      prestiged = true;
      bestThisCycle = 1;
      stallDays = 0;
    }

    days.push({
      day,
      steps,
      enemiesDefeated,
      goldEarned,
      blackouts,
      upgradesBought,
      prestiged,
      floor: s.floor,
      deepestFloor,
      levels: `${s.upgrades.attack}/${s.upgrades.hp}/${s.upgrades.speed}`,
      prestigePoints: s.prestige.points,
      newRecord,
      deadSteps: dayDead,
    });
  });

  return {
    days,
    unlockDays,
    prestigeDays,
    firstBlackoutDay,
    rewardingOpenRate: bigOpens === 0 ? 0 : rewardingOpens / bigOpens,
    firstWeekItemOpenRate: weekOpens === 0 ? 0 : weekItemOpens / weekOpens,
    firstWeekItems,
    firstWeekChests,
    firstWeekSold,
    firstWeekCrafted,
    firstWeekSet2Share: weekSteps === 0 ? 0 : weekSet2 / weekSteps,
    firstWeekSet3Share: weekSteps === 0 ? 0 : weekSet3 / weekSteps,
    runDepths,
    climbs,
    snapshots,
    recordDays,
    biomeDays,
    totalSteps,
    deadSteps,
    final: s,
  };
}

/** Walk-back and first-enemy distance for the state at the end of `day`. */
function snapshot(state: GameState, day: number, b: Balance): SimSnapshot {
  const speed = heroSpeed(state.upgrades, state.prestige.upgrades, b, gearStats(state.equipment, b).speed);
  return {
    day,
    walkBack: walkBackSteps(state, b),
    firstEnemySteps: Math.ceil(enemyPosition(1, 0, b) / speed - 1e-9),
  };
}

/**
 * Steps to get from the start of floor 1 back to the run's frontier, as after a
 * blackout (full HP, today's stats and gear, no purchases on the way): the
 * start of the run's deepest floor, or the step where the hero blacks out on
 * the way if that comes first. Null if it takes over `cap` steps.
 */
export function walkBackSteps(state: GameState, b: Balance = DEFAULT_BALANCE, cap = 200_000): number | null {
  const target = state.deepestFloor;
  let s = blackout(state, b);
  let steps = 0;
  // Big strides first, then single steps, so the count is exact but cheap.
  for (const stride of [1000, 100, 10, 1]) {
    for (;;) {
      if (s.floor >= target) return steps;
      if (steps + stride > cap) break;
      const { state: next, report } = applySteps(s, stride, b);
      if (report.blackouts > 0 || next.floor >= target) {
        if (stride === 1) return steps + 1;
        break;
      }
      s = next;
      steps += stride;
    }
  }
  return s.floor >= target ? steps : null;
}

/** Longest run of days in [from, to] with no new lifetime deepest floor. */
export function longestRecordGap(recordDays: readonly number[], from: number, to: number): number {
  const records = new Set(recordDays);
  let best = 0;
  let run = 0;
  for (let d = from; d <= to; d++) {
    run = records.has(d) ? 0 : run + 1;
    best = Math.max(best, run);
  }
  return best;
}

/** Average extra depth of each finished run over the one before it (null with fewer than 2 runs). */
export function depthPerRun(runDepths: readonly number[]): number | null {
  if (runDepths.length < 2) return null;
  return (runDepths[runDepths.length - 1] - runDepths[0]) / (runDepths.length - 1);
}

export interface ArmorReach {
  /** The floor the hero is on, wearing the best armor that drops there (a full Epic set of the floor's tier). */
  floor: number;
  armor: number;
  /** Deepest floor with an enemy that armor fully blocks (0: none). */
  blockedTo: number;
}

/**
 * How deep armor makes enemies harmless: for each floor from 1 to `maxFloor`,
 * the deepest floor whose weakest enemy hits for no more than a full set of
 * the floor's tier of armor, of `rarity` (the rarest by default). Pacing wants blockedTo - floor <= 2.
 */
export function armorReach(b: Balance = DEFAULT_BALANCE, maxFloor = 40, rarity: Rarity = 'epic'): ArmorReach[] {
  const out: ArmorReach[] = [];
  const armorKinds = Object.entries(b.gear.kinds).filter(([, k]) => k.slot !== 'weapon');
  for (let floor = 1; floor <= maxFloor; floor++) {
    const tier = floorTier(floor, b);
    let eq: Equipment = noEquipment();
    // The strongest piece of the tier for each slot.
    for (const [id, k] of armorKinds) {
      const prev = eq[k.slot];
      const better = prev === null || gearStats({ ...noEquipment(), [k.slot]: itemId(id, tier, rarity) }, b).armor > gearStats({ ...noEquipment(), [k.slot]: prev }, b).armor;
      if (better) eq = { ...eq, [k.slot]: itemId(id, tier, rarity) };
    }
    const armor = gearStats(eq, b).armor;
    let blockedTo = 0;
    // Enemy hits only grow with depth, so look until a whole floor hits harder than the armor.
    for (let f = 1; f <= maxFloor * 2; f++) {
      const hits = b.enemyPositions.map((_, i) => enemyAttack(f, i, b));
      if (hits.some((h) => h <= armor)) blockedTo = f;
      else if (f > floor) break;
    }
    out.push({ floor, armor, blockedTo });
  }
  return out;
}
