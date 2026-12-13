# Iteration 1: Ticks, attack speed and enemy types

## Why

Every fight today is the same trade of blows, and every enemy is the same Goblin, so a walk's only story is "more numbers". Iteration 1 gives fights a rhythm (who swings when) and each floor two or three kinds of enemy. The iteration 0 sweep also showed that re-walking cleared floors eats half the steps (51% dead steps, about 1,900 steps to walk back on day 60), and that faster Speed alone makes it worse while floors grow only 5% each. Sam ruled out auto-walking easy floors; Speed scaling is the answer, so this change retunes floor and Speed growth together.

## What Changes

- **A step is a tick.** The specs call each credited step one tick, and distance on a floor is measured in floor units (Speed = units per tick). Nothing about walking changes.
- **Swing timers.** The hero swings every N ticks (bare hands: every tick, so N = 1 until weapons arrive in iteration 2). Each enemy type has its own swing interval and swings on its Nth, 2Nth, 3Nth tick of the fight, so a slow enemy gives the hero a few free hits first. Swings on the same tick land together (today's rule: if both fall, the hero gets the gold, then blacks out). The fight's tick count is saved, so a fight split across two syncs plays out exactly as one.
- **Three enemy types** (multipliers on the floor's base enemy):

  | Type | HP | Hit | Gold | Swings |
  | --- | --- | --- | --- | --- |
  | Rat | ×0.6 | ×0.5 | ×0.6 | every tick |
  | Goblin | ×1 | ×2 | ×1 | every 2nd tick |
  | Ogre | ×2.2 | ×5 | ×2.5 | every 4th tick |

  Floors cycle through three line-ups: Rat, Goblin, Rat / Goblin, Rat, Goblin / Rat, Goblin, Ogre. So every third floor ends with an Ogre. Gold per floor stays about the same as today.
- **Retune so Speed cuts re-walking** (needs Sam's OK): floors start at 900 units (was 600) and grow 20% each (was 5%); Speed grows 29% per level (was 10%); prestige pays 4 × 1.4^(deepest − 10) points (was 3 ×). The research suggested about +20% for both; with +20% Speed the walk back stays near 3,000 steps, so Speed needs about +29%.
- **Main screen** shows the enemy's name and how often it swings ("Ogre · hits for 14 every 4 steps").
- Save version 4 → 5 (adds the fight's tick count). Older saves migrate; a fight in progress restarts its timer.

**Gameplay:** yes. Prototype sweep, 5 seeds (7,000-step walker unless noted; main → this change):

| Target | Goal | Main | Proposed |
| --- | --- | --- | --- |
| First floor 10 (7k / 3.5k) | day 4-7 / 10-14 | 5.4 / 10.2 | 5.4 / 9.8 (just short) |
| First blackout (7k) | day 1-2.9 | 1.2 | 1.6 |
| Second climb / first | 0.5-0.7 | 0.59 | 0.59 |
| 2. Depth per run (7k / 3.5k) | ≥ 1 / ≥ 0.7 | 1.03 / 0.42 ✗ | 2.41 / 0.80 |
| 4. Dead-step share | ≤ 40% | 51% ✗ | 36% |
| 5. Walk back day 30/60/90 | d60 ≤ 1,000, d90 < d30 | 2,742 / 1,888 / 1,767 ✗ | 1,031 / 674 / 837 |
| 6. Skipping a stat | ≥ 1.2× | Speed 1.26× | Speed 2.3×, Attack 2.1×, HP 1.9× |
| 7. Walker spread | ≤ 3× | 5.4× ✗ | 4.7× ✗ |
| 3. Climb back | ≥ 1 day | 0.43 ✗ | 0.51 ✗ |
| 1. Record gap | ≤ 7 days (baseline) | 21 ✗ | 30 ✗ |

So 2, 4 and 5 move to passing; climb-back, walker spread and record gap still miss and stay with iteration 3 (run-wide multipliers) and later. The final numbers will move a little while building; they go in `sweep.md`. (Built with floor 1 at 900 units so the 3,500-step walker reaches floor 10 on day 10.2; see `sweep.md`.) Floor 1's first enemy is 4 steps away by day 30 and 1 step by day 60.

**Native code:** none. No new package or app.json change; the existing dev APK picks it up as an EAS Update.

**Out of scope:** weapons and a hero swing speed other than 1 (iteration 2), armor, dodge and crit, per-type loot, enemy names or a per-type count on the While-you-walked card, biomes (enemy line-ups per biome come in iteration 8), the card wording after a blackout, and run-wide prestige multipliers.

## Capabilities

### Modified Capabilities
- `delve`: steps are ticks; swing timers; three enemy types on rotating line-ups; longer, faster-growing floors.
- `upgrades`: Speed grows 29% per level.
- `prestige`: points start at 4 at floor 10.
- `save-data`: version 5 saves the fight's tick count.
- `pacing`: the "currently" numbers of the first-week targets.

## Impact

Game logic (combat in `delve.ts`, enemy types and line-ups and the new numbers in `balance.ts`, save version and migration), the main screen's enemy line, tests, and this change's sweep record. No new dependencies.
