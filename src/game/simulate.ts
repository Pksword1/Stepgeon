import { DEFAULT_BALANCE, type Balance } from './balance';
import { applySteps } from './delve';
import { buyPermanent, canBuyPermanent, canPrestige, nextPermanentCost, PERMANENT_KEYS, prestige } from './prestige';
import { initialState } from './state';
import type { GameState } from './types';
import { buyUpgrade, canBuyUpgrade, nextUpgradeCost, STAT_KEYS } from './upgrades';

/**
 * Pacing simulator: plays a "typical walker" through N days so balance changes
 * can be judged by numbers instead of by feel. Pure and deterministic (seeded).
 * Run it with `npm run simulate`.
 */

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
}

export interface SimSummary {
  days: SimDay[];
  /** Day each prestige cycle first reached the unlock floor (index 0 = first cycle). */
  unlockDays: number[];
  prestigeDays: number[];
  firstBlackoutDay: number | null;
  /** Share of app opens with 1,000+ steps that beat at least one enemy. */
  rewardingOpenRate: number;
  final: GameState;
}

/** Mulberry32: tiny seeded PRNG so runs are reproducible. */
export function makeRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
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

/** An eager player: keep buying the cheapest gold upgrade until broke. */
function spendGold(state: GameState, b: Balance): { state: GameState; bought: number } {
  let s = state;
  let bought = 0;
  for (;;) {
    const affordable = STAT_KEYS.filter((k) => canBuyUpgrade(s, k, b));
    if (affordable.length === 0) return { state: s, bought };
    const cheapest = affordable.reduce((a, k) => (nextUpgradeCost(s, k, b) < nextUpgradeCost(s, a, b) ? k : a));
    s = buyUpgrade(s, cheapest, b);
    bought += 1;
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
  let bestThisCycle = 1;
  let stallDays = 0;

  daily.forEach((steps, i) => {
    const day = i + 1;
    let enemiesDefeated = 0;
    let goldEarned = 0;
    let blackouts = 0;
    let upgradesBought = 0;
    let prestiged = false;

    let given = 0;
    opts.openSplits.forEach((share, j) => {
      const last = j === opts.openSplits.length - 1;
      const chunk = last ? steps - given : Math.round(steps * share);
      given += chunk;
      const { state, report } = applySteps(s, chunk, b);
      s = state;
      enemiesDefeated += report.enemiesDefeated;
      goldEarned += report.goldEarned;
      blackouts += report.blackouts;
      if (chunk >= 1000) {
        bigOpens += 1;
        if (report.enemiesDefeated > 0) rewardingOpens += 1;
      }
      if (canPrestige(s, b) && unlockDays.length === prestigeDays.length) unlockDays.push(day);
      const spent = spendGold(s, b);
      s = spent.state;
      upgradesBought += spent.bought;
    });

    if (blackouts > 0 && firstBlackoutDay === null) firstBlackoutDay = day;
    if (s.deepestFloor > bestThisCycle) {
      bestThisCycle = s.deepestFloor;
      stallDays = 0;
    } else {
      stallDays += 1;
    }
    const deepestFloor = s.deepestFloor;
    if (canPrestige(s, b) && stallDays >= opts.prestigeAfterStallDays) {
      s = spendPoints(prestige(s, b), b);
      s = spendGold(s, b).state;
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
    });
  });

  return {
    days,
    unlockDays,
    prestigeDays,
    firstBlackoutDay,
    rewardingOpenRate: bigOpens === 0 ? 0 : rewardingOpens / bigOpens,
    final: s,
  };
}

