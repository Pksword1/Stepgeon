# Tasks

## 1. Seeded random numbers

- [x] 1.1 Add `src/game/rng.ts` (Mulberry32 step on a saved 32-bit state) and switch the simulator's step generator to it; verify the 45-day sweep output is byte-identical and unit tests cover repeatability and save/reload
- [x] 1.2 Add `rng` to the game state, seeded through `initialState`/`deserialize` arguments, with the storage layer supplying random seeds; verify with tests that no delve, upgrade or prestige rule changes the random state

## 2. Enemy types as data

- [x] 2.1 Add enemy types and the floor roster to `balance.ts` (one Goblin at ×1 everywhere) and route enemy HP, attack and gold through them; verify with a golden test over floors 1 to 60 and the scaling scenario with a test type

## 3. Saved While-you-walked card

- [x] 3.1 Add `mergeReports` and the card (`report` + `since`) to the state; `syncSteps` merges into it, prestige and a new `dismissReport` clear it; verify with unit tests for every scenario in the delve delta
- [x] 3.2 Bump the save to version 4 with migration from versions 1 to 3; verify with migration and bad-save tests
- [x] 3.3 Show the saved card with "since <time>" and a "Got it" button on the main screen; verify in the web preview with fake steps (two syncs add up, reload keeps it, Got it clears it)

## 4. Simulator and pacing spec

- [x] 4.1 Add a buy-policy option, 50-step slicing with dead-step accounting, walk-back and first-enemy distance on days 30/60/90, record gaps, depth per run and climb-back steps to the simulator; verify with unit tests on small hand-checked runs
- [x] 4.2 Extend `npm run sweep` with the 90-day block and the skip-a-stat policies, keeping the 45-day lines unchanged; verify by running it
- [x] 4.3 Record main's numbers for all seven targets in this change and note which ones main misses

## 5. Pacing and playtest

- [x] 5.1 Run `npm run sweep` on main and on this branch and record both for 3,500, 7,000 and 12,000 steps; the 45-day lines must match exactly
- [x] 5.2 Confirm the existing pacing targets still hold (they must, as nothing changed) and that the new targets are in the pacing spec
- [x] 5.3 Merge to main (EAS Update to the development channel; no native change, so no new dev APK) and playtest in the Android emulator (Sam's rule until the MVP is finished): credit a few walks' worth of steps and check that the card adds up across opens and survives closing the app
- [x] 5.4 Write a short playtest note in this change (Sam ticks the playtest)
- [x] 5.5 `npm run check` passes

Notes: 4.3 and 5.1 are in `sweep.md`. 3.3 checked in the web preview: two fake-step syncs added up to one card (2,000 steps, 3 floors, 9 enemies, +45 gold), a reload kept it, Got it cleared it and the next walk started a new card.

## Playtest note (emulator, 2026-12-13)

Stepgeon_API36 emulator, dev build of main after PR 7, steps written with Health Connect Toolbox 2.3.5.

- 1,500 steps: card "since 10:48 AM", 1,500 steps, 2 floors cleared to floor 3, 7 enemies, +33 gold.
- +1,000 steps after backgrounding: the card added up to 2,500 steps, 3 floors to floor 4, 11 enemies, +59 gold, same "since" time.
- Force-stop and reopen: same card. Got it: card gone, still gone after another reopen. +500 steps: new card "since 10:51 AM" (3 enemies, 1 blackout, +15 gold, back on floor 1).
- No crashes, red boxes or layout problems.

Felt off (candidates for a later change, not fixed here):
- After a blackout the card says "Pressed on along the corridor" when no floor was cleared. "Blacked out on floor 4, back to floor 1" would read better.
- "Since" is the time of the first open that found steps, not when the walk started, which reads oddly for a morning walk opened at noon.
- Emulator only: the very first read after the Toolbox wrote steps returned 0 until Health Connect listed the Toolbox as a step source. Nothing was lost (the next open credited them). Not expected on a phone, where the step app is already a source.

## Workflow follow-up

- Archive once merged and playtested; log any decisions in `openspec/decisions.md`.
