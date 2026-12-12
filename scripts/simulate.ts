/**
 * Pacing report: `npm run simulate -- [--days 30] [--mean 7000] [--seed 1] [--opens 3] [--stall 1]`
 * Prints a day-by-day table for the live balance.
 */
import { simulate } from '../src/game';

function arg(name: string, fallback: number): number {
  const i = process.argv.indexOf(`--${name}`);
  const v = i >= 0 ? Number(process.argv[i + 1]) : NaN;
  return Number.isFinite(v) ? v : fallback;
}

const days = Math.min(365, Math.max(1, Math.round(arg('days', 30))));
const meanSteps = arg('mean', 7000);
const seed = arg('seed', 1);
const opens = Math.max(1, Math.round(arg('opens', 3)));
const prestigeAfterStallDays = Math.max(0, Math.round(arg('stall', 1)));
const openSplits = Array.from({ length: opens }, () => 1 / opens);

const sim = simulate({ days, meanSteps, seed, openSplits, prestigeAfterStallDays });
const pad = (v: string | number, n: number) => String(v).padStart(n);

console.log(`${days} days, ~${meanSteps} steps/day, ${opens} opens/day, seed ${seed}`);
console.log(' day   steps  kills   gold+  blackouts  buys  floor  deepest  atk/hp/spd  PP');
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
    ].join(' ') + (d.prestiged ? '  << prestige' : ''),
  );
}
console.log(
  `First blackout: day ${sim.firstBlackoutDay ?? '-'}. Floor 10 reached on day(s) ${sim.unlockDays.join(', ') || '-'}. ` +
    `Prestiged on day(s) ${sim.prestigeDays.join(', ') || '-'}. ` +
    `${Math.round(sim.rewardingOpenRate * 100)}% of 1,000+ step opens beat an enemy.`,
);
