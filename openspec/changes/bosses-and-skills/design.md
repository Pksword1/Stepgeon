# Design

## Context

See proposal.md for the why. Fights are resolved tick by tick in one function, walks in bulk, and a batch is split where a potion ends. Bulk and step-by-step must match.

## Goals / Non-Goals

- Goal: bosses and skills are part of the pure step resolution, so the sim, syncs and replays agree
- Non-goal: a general effect system. Five skills are five named rules with their numbers in `balance.ts`

## Decisions

- **The boss is an enemy type.** The lookup of who stands at a spot takes the deepest boss floor beaten this run. The corridor and sim use the same lookup, so nothing can disagree. Alternative: a special fight mode, rejected as a second copy of the combat rules.
- **Saved fields:** for the run, the deepest boss floor beaten and the standing boss's damage taken (only one boss can be wounded at a time, since the next lies behind it); for life, the deepest boss floor ever beaten; for skills, the two slots, their charge, and whether Sunder is active in the current fight. Learned skills follow from the lifetime records and are not saved.
- **Charge is a counter, not a clock.** Walking adds the steps walked, capped. In a fight, each tick adds 1 before that tick's swings. This keeps long walks a single addition.
- **Wounds are written at the blackout.** During a fight the enemy's saved HP already carries over between syncs.
- **No new random draws.** Skills use no dice, so dodge, crit and loot rolls keep their order. The boss item draws kind and rarity like a chest.
- **Plunder and learning** change stats only at an enemy's defeat or a staircase, where the code already refreshes the hero's stats.

## Risks / Trade-offs

- [Boss walls feel bad by hand although the sim is fine] → Wounds guarantee progress, and the card shows the boss's HP left. HP and hit are one number each to tune.
- [Later bosses fall fast once the hero is strong enough: the last try takes about 8 to 14 steps] → Accepted for now. All tries together take about 70 steps.
- [Skills feel like a flat bonus, as potions might] → Checked in the playtest. Names show in the corridor when a skill fires.
- [The prototype put all effects in one place without Plunder or the sure Rare item] → The real code is measured again before merge.
- [Specs here build on `hometown-core`, which is not archived yet] → Archive that change first. Its playtest also decides the 15% this change moves to 17%.
