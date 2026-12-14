/**
 * Pacing report: `npm run simulate -- [--days 30] [--mean 7000] [--seed 1] [--opens 3] [--hint 5000] [--policy no-speed]`
 * Prints a day-by-day table for the live balance.
 */
import { DEFAULT_BALANCE, DEFAULT_SIM_OPTIONS, simulate, type BuyPolicy } from '../src/game';

function arg(name: string, fallback: number): number {
  const i = process.argv.indexOf(`--${name}`);
  const v = i >= 0 ? Number(process.argv[i + 1]) : NaN;
  return Number.isFinite(v) ? v : fallback;
}

const days = Math.min(365, Math.max(1, Math.round(arg('days', 30))));
const meanSteps = arg('mean', 7000);
const seed = arg('seed', 1);
const opens = Math.max(1, Math.round(arg('opens', 3)));
// Steps with no new deepest floor before the prestige hint (the sim prestiges on it).
const prestigeHintSteps = Math.max(1, Math.round(arg('hint', DEFAULT_BALANCE.prestigeHintSteps)));
const balance = { ...DEFAULT_BALANCE, prestigeHintSteps };
const openSplits = Array.from({ length: opens }, () => 1 / opens);
const policyArg = process.argv[process.argv.indexOf('--policy') + 1];
const POLICIES: BuyPolicy[] = ['cheapest', 'no-attack', 'no-hp', 'no-speed'];
const buyPolicy = POLICIES.find((p) => p === policyArg) ?? 'cheapest';

const sim = simulate({ days, meanSteps, seed, openSplits, balance, buyPolicy });
const pad = (v: string | number, n: number) => String(v).padStart(n);

console.log(`${days} days, ~${meanSteps} steps/day, ${opens} opens/day, seed ${seed}, buying ${buyPolicy}, prestige hint at ${prestigeHintSteps} steps`);
console.log(' day   steps  kills   gold+  blackouts  buys  floor  deepest  atk/hp/spd  PP  dead');
for (const d of sim.days) {
  console.log(
    [
      pad(d.day, 4),
      pad(d.steps, 7),
      pad(d.enemiesDefeated, 6),
      pad(d.goldEarned, 7),
      pad(d.blackouts, 10),
      pad(d.upgradesBought, 5),
      pad(d.floor, 6),
      pad(d.deepestFloor, 8),
      pad(d.levels, 11),
      pad(d.prestigePoints, 3),
      pad(d.steps ? `${Math.round((d.deadSteps / d.steps) * 100)}%` : '-', 5),
    ].join(' ') + (d.newRecord ? '  new record' : '') + (d.prestiged ? '  << prestige' : ''),
  );
}
console.log(
  `First blackout: day ${sim.firstBlackoutDay ?? '-'}. Floor 10 reached on day(s) ${sim.unlockDays.join(', ') || '-'}. ` +
    `Prestiged on day(s) ${sim.prestigeDays.join(', ') || '-'}. ` +
    `${Math.round(sim.rewardingOpenRate * 100)}% of 1,000+ step opens beat an enemy.`,
);
for (const snap of sim.snapshots) {
  console.log(
    `Day ${snap.day}: walk back to the run's deepest floor ${snap.walkBack === null ? 'fails (blackout)' : `${snap.walkBack} steps`}, ` +
      `floor 1's first enemy ${snap.firstEnemySteps} steps away.`,
  );
}
console.log(`Dead steps (floors ${DEFAULT_SIM_OPTIONS.deadFloorGap}+ below the run's best): ${Math.round((sim.deadSteps / Math.max(1, sim.totalSteps)) * 100)}%.`);
