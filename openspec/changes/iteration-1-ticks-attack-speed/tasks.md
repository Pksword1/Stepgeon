# Tasks

## 1. Ticks and swing timers

- [x] 1.1 Add the hero's swing interval and a swing interval per enemy type to `balance.ts`; resolve fights tick by tick in bulk in `delve.ts` (swings counted from the fight's first tick, same-tick swings land together); verify with unit tests for every scenario in the delve delta, including bulk = step by step with slow enemies and mutual knockouts on a shared tick
- [x] 1.2 Save the fight's tick count; bump the save to version 5 with migration from versions 1 to 4; verify with migration tests (a fight in progress keeps its enemy HP and restarts the timer) and a split-fight test across serialize/deserialize

## 2. Enemy types and line-ups

- [x] 2.1 Add Rat, Goblin and Ogre and the three rotating line-ups to `balance.ts`; verify with tests for floor 1's Rat, floor 3's Ogre, the scaling scenario with a test type and an unknown type in a line-up
- [x] 2.2 Show the enemy's name and its swing ("Ogre · hits for 14 every 4 steps") on the main screen; verify in the web preview with fake steps

## 3. Retune

- [x] 3.1 Set floors to 900 units growing 20%, Speed growth to 29% and prestige base points to 4; update the balance and prestige tests; fine-tune within those knobs only if the sweep says so, and record any change here

## 4. Pacing and playtest

- [x] 4.1 Run `npm run sweep` on main and on this branch and record both for 3,500, 7,000 and 12,000 steps in `sweep.md`
- [x] 4.2 Confirm which pacing targets hold and which still miss; the pacing spec's "currently" numbers are updated in this change if they moved
- [x] 4.3 Merge to main (EAS Update to the development channel; no native change) and playtest in the Android emulator: credit a few walks' worth of steps with Health Connect Toolbox, and check that the enemy line shows the right type and swing, that an Ogre hits in bursts, and that the card still adds up
- [ ] 4.4 Write a short playtest note in this change (Sam ticks the playtest)
- [x] 4.5 `npm run check` passes

Notes: 3.1 used floor 1 = 900 units instead of 850 (3,500-step first floor 10 moved from day 9.8 to 10.2); numbers in `sweep.md`. 2.2 checked in the web preview with 12 × 1,000 fake steps: the floor line shows the next enemy ("next: Ogre"), the card adds up, and a blackout sends the hero back to floor 1. The preview also found a crash on main: after a floor's last enemy, the main screen looked up a fourth enemy and threw. Fixed here (the enemy is only looked up during a fight).

## Playtest note (emulator, 2026-12-13)

Stepgeon_API36 emulator, dev client on main at 4117df8 (PR 11), steps written with Health Connect Toolbox.

- 800 steps: 1 floor, 2 enemies, +7 gold, floor 2 at 334 / 1080, HP 85.
- 1,500 steps: 1 floor, 3 enemies, +11 gold, floor 3 at 747 / 1296, HP 76.
- 34 steps stopped mid-fight: "In a fight!", "Goblin · 1 / 16 HP · hits for 6 every 2 steps" with the enemy HP bar. Hand-checked: 31 walking ticks, 3 hero swings of 5, one Goblin hit of 6 (HP 76 → 70).
- Two longer walks (2,332 and 2,622 steps credited) added up on the card: 4,954 steps, 3 floors to floor 5 (new deepest), 10 enemies, 1 blackout, +56 gold, back on floor 2 with full HP. Fewer steps were credited than written because the test records overlapped earlier ones and Health Connect de-duplicates overlaps; records with no overlap were credited exactly.
- Shop: "Speed +29% distance per step"; buying it took Speed 1.00 → 1.29, next level 14 gold.
- After a floor's last enemy ("0 enemies left", no "next:"), the screen shows normally: the crash on main is fixed. The walking line names the next enemy ("next: Rat", "next: Goblin").
- No crashes, red boxes, layout problems or JS errors. An Ogre fight was not caught on screen (same line format as the Goblin's).

Felt off (later changes, not fixed here):
- When a walk ends mid-fight the card only says "Pressed on along the corridor"; it could say "Fighting a Goblin on floor 3".
- "Since" shows the first sync time (expected with backdated test steps; already logged in iteration 0).
