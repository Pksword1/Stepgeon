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
- [ ] 4.3 Merge to main (EAS Update to the development channel; no native change) and playtest in the Android emulator: credit a few walks' worth of steps with Health Connect Toolbox, and check that the enemy line shows the right type and swing, that an Ogre hits in bursts, and that the card still adds up
- [ ] 4.4 Write a short playtest note in this change (Sam ticks the playtest)
- [x] 4.5 `npm run check` passes

Notes: 3.1 used floor 1 = 900 units instead of 850 (3,500-step first floor 10 moved from day 9.8 to 10.2); numbers in `sweep.md`. 2.2 checked in the web preview with 12 × 1,000 fake steps: the floor line shows the next enemy ("next: Ogre"), the card adds up, and a blackout sends the hero back to floor 1. The preview also found a crash on main: after a floor's last enemy, the main screen looked up a fourth enemy and threw. Fixed here (the enemy is only looked up during a fight).
