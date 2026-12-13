# Design

## Context

Game logic is pure (no clock, no I/O). The card lives in `useGame` state only. Enemy numbers are four functions of the floor. The simulator already has a seeded Mulberry32 generator for daily steps.

## Decisions

- **Random state = one unsigned 32-bit integer in the save, Mulberry32.** `nextRandom(rng) -> { value, rng }` in `src/game/rng.ts`, reused by the simulator's step generator so there is one implementation. Rejected: storing a seed plus a draw count (replaying n draws gets slower forever) and a bigger generator (no need at this scale).
- **Seeds come from outside the game logic.** `initialState(b, seed)` and `deserialize(raw, newSeed)` take the seed as an argument; the storage layer passes `Math.random()`-derived seeds. Tests pass fixed seeds. Rejected: hashing the save (two identical fresh saves would share a seed).
- **Card = a `DelveReport` plus `since` (ISO time) on the state, `null` when dismissed.** `mergeReports(a, b)` is pure and tested. `syncSteps` merges the new report into the saved card, so the card is saved in the same write as the steps that made it (no chance of steps credited but card lost). `dismissReport` and `prestige` set it to `null`.
- **Enemy types as data in `balance.ts`.** `enemyTypes: Record<id, {name, hp, attack, gold}>` and `floorRoster(floor) -> type id per spot` (today always `goblin`). `enemyMaxHp/enemyAttack/enemyGold` take the spot index and multiply the floor value, rounding after the multiply. With ×1 the result equals today's to the integer, which a golden test over floors 1 to 60 checks. The current enemy's type is derived from floor and spot, so it is not saved.
- **Sim measures by splitting opens, not by changing the game.** Dead-step share needs to know which floor each step was on; the sim credits each open in 50-step slices and attributes each slice to its starting floor (bulk and step-by-step give the same state, so this changes no result). Walk-back steps: copy the state at the end of the day, black it out, credit steps until it reaches the run's deepest floor (or blacks out again, shown as "x"). Climb-back is counted in steps from the prestige to the unlock, divided by the walker's mean steps.
- **Sweep stays backward compatible.** The 45-day lines print exactly as today, so the before/after diff of those lines proves no gameplay change; the 90-day block is new.

## Risks / Trade-offs

- [Card grows forever if never dismissed] → it shows "since <time>", which makes a stale card obvious; revisit after the playtest.
- [Sim slicing makes the 90-day sweep slower] → measured; if over ~30 s, slice only the 7,000-step walker.
