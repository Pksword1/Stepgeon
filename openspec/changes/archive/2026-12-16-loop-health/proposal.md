# Loop health: prestige hint and Buy max

## Why

The main loop review (2026-12-14, https://claude.ai/artifact/FgkYyUUqgogismsSozQ6kU) found that when to prestige is the real decision of the mid game, and the game gives no help with it. The sim prestiges after a day with no new deepest floor; a player who keeps pushing instead re-runs the same 5-6 floor gauntlet 5 to 11 times a day (the Fungal Caves "wall" and the long second climb from the playtests). After a late prestige the shops also need dozens of single taps. Sam chose to fix these before the logbook.

## What Changes

- **Prestige hint.** The game counts the steps walked since this run last reached a new deepest floor (saved, reset by a new deepest floor and by prestige). Once prestige is unlocked and that count reaches **5,000 steps**, the game says so:
  - the "While you walked…" card adds a line: "No new deepest floor in 6,200 steps. Returning to the surface now pays 1,707 points (11 Legacy levels)."
  - the prestige button's sub-line says the same in short ("Good time: no new deepest floor in 6,200 steps") and the button is highlighted.
  It is advice only. Nothing happens on its own.
- **The sim follows the hint.** The simulator prestiges at the first app open where the hint shows, instead of after a calendar day with no new record, so the sweep measures the advice players actually get.
- **Spend all gold.** One button in the gold shop buys the cheapest stat again and again until nothing is affordable (the sim's policy). Single-stat taps stay.
- **Max on permanent upgrades.** Each permanent upgrade row gets a "Max" button that buys as many levels of that upgrade as the points allow (Head Start stops at its last level).
- Save version 12 → 13 (steps since the run's last new deepest floor). Old saves start at 0.

**What the sim says (prototype of the hint rule, 5 seeds, 90 days).** Prestiging on a 5,000-step hint instead of a 1-day stall:

| | main (1-day stall) | hint at 5,000 steps |
| --- | --- | --- |
| 7,000 record gap (≤ 7 days) | 6 ✓ | 5 ✓ |
| 7,000 depth per run (≥ 1) | 12.6 ✓ | 9.9 ✓ |
| 7,000 climb back (≥ 1 day) | 1.50 ✓ | 1.35 ✓ |
| 7,000 dead steps (≤ 40%) | 32% ✓ | 24% ✓ |
| 7,000 walk-back d30/60/90 | 1,732 / 2,176 / 3,028 ✗ | 1,383 / 1,862 / 1,821 ✗ |
| 3,500 record gap (baseline, vs 10) | 28 | 12 |
| 3,500 deepest by day 45 | 19 | 28 |
| Second climb, 20 seeds (0.5-0.7) | 0.58 ✓ | 0.65 ✓ |

The hint is good advice for every walker, and helps the 3,500-step walker most. 3,000 steps prestiged too often (record gap 13 days ✗); 7,000 put the second climb below target (0.45). First floor 10 and the first week cannot move (no prestige before it).

**Prestige point retune: measured, not proposed.** Lowering point growth from 1.4 per floor to 1.35, 1.33, 1.3 or 1.2 slows the runaway (7,000-step deepest by day 45: 77 → 61 / 51 / 43 / 31) but breaks the record-cadence target every time (gap 9 to 34 days), with or without the hint, and does not fix the walk-back. With exponential enemies, exponential prestige income is what keeps new records coming. Big numbers already show compactly (12.3k, 4.5M, 7.8B), and Buy max removes the tapping. Kept at 1.4.

**Gameplay:** yes (the sim's prestige rule changes, and the card and shops change what the player sees and does). Targets it can move: record cadence, depth per run, climb-back, dead-step share, walk-back, second climb. No new target.

**Native code:** none. Ships as an EAS Update to the development channel.

**Out of scope:** changing where a blackout sends the hero, the walk-back target, prestige point growth, armor that fades with depth, an automatic prestige, a separate Max button per gold stat, the prestige confirm staying armed after leaving the screen.

## Capabilities

### New Capabilities
None.

### Modified Capabilities
- `prestige`: the prestige hint (steps since the run's last new deepest floor, card line, button), and Max for permanent upgrades.
- `upgrades`: Spend all gold.
- `pacing`: the simulator prestiges on the hint.
- `save-data`: version 13.

## Impact

`balance.ts` (hint threshold), `delve.ts` (count steps since the run's last new deepest floor, bulk and step-by-step alike), `prestige.ts` (hint, Legacy levels for a number of points, buy max, reset on prestige), `upgrades.ts` (spend all gold), card line and shop buttons in `index.tsx`, save migration in `state.ts`, simulator and sweep, tests, `roadmap.md` and `decisions.md`.

## As built (2026-12-14)

- Sam approved as proposed (hint at 5,000 steps, no point growth retune).
- Built as proposed. The hint line goes under "Now on floor N" on the card, in gold; the prestige button gets a gold border and starts its sub-line with "Good time: …". The Legacy count is the extra levels the pending points buy on top of what the held points already buy.
- After the playtest (Sam, 2026-12-16): the hint says "your last N steps" and names the run's best floor ("No new deepest floor in your last 6,200 steps (this run's best: floor 28). …"), because a card adding up several walks could also say "Cleared 81 floors"; a maxed Head Start shows no Max button.
- Sweep after: all 7,000-step targets hold except walk-back (known miss); dead steps 24%, gap 5 days, second climb 0.65 over 20 seeds. See `sweep.md`.
