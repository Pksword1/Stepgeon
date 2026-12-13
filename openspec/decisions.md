# Decision log

Short record of what was chosen and what was rejected, so settled questions stay settled. Newest first. Add a line when a change is archived or when Sam makes a call outside a change.

## Decided

- 2026-12-13: Buying an HP or Vigor level mid-run also raises current HP by the same amount. Sam accepted this for now, even though repeated buys act like healing.
- 2026-12-13: Until the MVP timeline (iterations 0 to 9 and V1 to V3) is finished, playtests happen in the Android emulator instead of on the phone. Phone playtests come back after the MVP.
- 2026-12-13: Adopt OpenSpec for game changes. Every gameplay change includes pacing sim numbers and a phone playtest before it is archived.
- 2026-12-12: Tuned numbers (PR 2): hero ATK 5 / HP 100 / SPD 1; upgrades +15% / +15% / +10% compounding, cost 10 × 1.4^level; enemy HP 10 (+25%/floor), ATK 2 (+20%), gold 4 (+20%); floor 600 (+5%); 3 enemies at 30/60/90%. Prestige points floor(3 × 1.4^(deepest − 10)); permanent upgrades +20% (Stride +10%), cost ceil(1.6^level).
- 2026-12-12: No healing (per step or between floors) for now. It may come later as an upgrade or prestige upgrade.
- 2026-12-12: Mutual knockout: the hero gets the enemy's gold, then blacks out.
- 2026-12-12: Blackout always returns to floor 1, with no softening. Gold and upgrades are kept.
- 2026-12-12: Prestige unlocks at floor 10 (fixed). Gold resets on prestige. Points scale with the deepest floor; permanent upgrade costs scale too.
- 2026-12-12: Enemies and floors are fixed, not random, so the sim is exact. Random floors are a later loop.
- 2026-12-12: Build this one core loop and play it for a week before stacking more loops. Art comes later.
- 2026-12-11: Steps come from the Health Connect aggregate on app open. No background service.

## Rejected

- 2026-12-12: A "pace" choice before each walk (Push / Plunder / Scout).
- 2026-12-12: Biome, boss and daily-goal layers in the first plan (parked, not rejected forever: bosses and varied floors are on the later-loops list).

## Parked (from the design plan, not built)

- Items and loot, more stats (defence, crit, gold find, healing), bosses every 10 floors, varied floors and biomes, art and animation.
- Lantern of Plunder gold upgrade (patch in project files, from before the core loop was rebuilt).

## Where the code and the design plan differ (as of 2026-12-13)

These are open, not decided. The specs describe what the code does today.

- **Daily soft cap not built.** The plan says steps above ~30,000 a day count at half value. The code credits every step.
- **Clock running backwards.** The plan says the last sync time never moves back. The code ignores a last sync time in the future, but saves `now` as the new last sync time even if it is earlier than the old one.
- **30-day limit vs "steps are never lost".** Steps older than 30 days before a sync are not credited (Health Connect's default history limit).
- **"First open after a walk: 2+ floors and first upgrades bought"** is a plan target that the sweep does not measure yet.
- **Pacing targets main misses (as of iteration 0):** record cadence, depth per run at 3,500 steps, climb back, dead-step share, day-60 walk-back and walker spread at floor 15. Numbers in `changes/iteration-0-foundations/sweep.md` (or its archive). Planned fixes: iteration 1 (floor and Speed growth) and iteration 3 (run-wide multipliers).
- **Main screen** is text and a progress bar, not the over-the-shoulder placeholder view in the plan.
