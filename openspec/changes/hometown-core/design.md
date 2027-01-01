# Design

## Context

Game rules are pure and get `now` passed in. Steps are resolved in bulk with the same result as one at a time. Today no rule uses the clock except step sync.

## Goals / Non-Goals

- Goal: crops run on the clock and potions on steps, with both rules pure and testable.
- Non-goal: any background work. Everything is worked out on the next app open.

## Decisions

- **Finish times are saved, not timers.** A planted plot and a brewing stove each store when they finish. Collecting compares that with `now`. If the phone's clock was set back, the remaining wait is cut to the crop's or brew's full time, so nothing gets stuck for longer than that.
- **Potions run out inside a walk.** Step resolution stops at the step where a potion ends, recomputes Attack and Speed, and goes on. Doing this in the shared resolver keeps bulk equal to step by step and keeps the corridor timeline right. Splitting the walk in the sync code instead would miss the corridor.
- **A potion multiplies the hero's final Attack or Speed**, after gear, permanent upgrades and the logbook. The prototype lowered enemy HP instead, which is the same apart from rounding.
- **Homestones from steps use a saved remainder**, so many small syncs pay the same as one big one.
- **Collecting runs in the same update as the sync**, on open and on each 15-second sync, and when the town screen opens.

## Risks / Trade-offs

- **Potions are nearly always on** for someone who opens the app three times a day (about 97% of steps in the sim). They can feel like a flat bonus, not a choice. The playtest should look for this. Shorter potions or dearer recipes are the first things to try.
- **Brewing takes Hide from Boots and Helms.** The sim brews first and still meets the targets.
- **The sim's player opens the app at 8:00, 14:30 and 21:00.** Someone who opens it once a day gets fewer potions and climbs more slowly.
