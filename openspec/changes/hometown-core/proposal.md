# Hometown core

## Why

Everything in the game happens in the dungeon, so an app open offers little beyond "Spend all gold". After month one the numbers also run away: a 7,000-step walker is on floor 181 by day 90. Sam chose a Hometown that opens up at floor milestones, and liked the slower pace of the balance lab. This is the first playable piece of it, and every later building depends on it. Design: https://claude.ai/artifact/8m7Zc3WAF6tRS9fDYgNKPx

## What Changes

- **Hometown screen**, opened from a button on the main screen once the hero has reached floor 2. Plain cards, no town art yet.
- **Homestones**, the town's currency: 1 per 500 steps, plus 1 for each new deepest floor of the run. Gold stays the dungeon's currency.
- **Floor reveals it, walking builds it.** Floors count by the lifetime deepest floor:

| Floor | Reveals | Homestones |
| --- | --- | --- |
| 2 | Farm with 1 plot | 5 |
| 5 | Stove | 10 |
| 7 | 2nd and 3rd plot | 15, then 33 |
| 13 | Glowcap seeds | free |

- **Two crops.** Crops and brewing use the clock, and nothing ever withers.

| Crop | Grows | Harvest | One potion costs | Brews | Potion, for the next 2,500 steps |
| --- | --- | --- | --- | --- | --- |
| Sunroot | 2 hours | 3 herbs | 3 herbs, 2 Hide × craft tier | 1 hour | +20% Attack |
| Glowcap | 6 hours | 3 herbs | 3 herbs, 3 Hide × craft tier | 3 hours | +25% Speed |

- **Little to tend.** Ripe crops and finished potions are collected by themselves on an app open. The player plants, brews (up to 3 of one potion at a time) and drinks. "Repeat all" replants and brews the same again. The shelf holds 6 of each potion, and up to 3 of a kind can be lined up (7,500 steps). Potions never heal.
- **Prestige and blackout keep the town**: buildings, Homestones, herbs, potions and the steps left on a drunk potion.
- **Tougher floors below 10.** Enemy HP and attack grow another 15% per floor from floor 11 on. Floors 1 to 10 don't change.
- Save version 14 → 15.

## What the sim says

Prototype, 7,000 steps a day, 20 seeds. Details in `sweep.md`.

| | Today | This change | Lab pace |
| --- | --- | --- | --- |
| Deepest floor, day 30 | 45 | 22 | 22 |
| Deepest floor, day 90 | 181 | 36 | about 39 |
| First floor 10 | day 3.9 | day 3.6 | |
| Longest wait for a new record, days 15 to 90 (average) | 5 days | 17 days | 16 days in the run we looked at |

- **The lab's own 25% is too much for this step.** It ends day 90 on floor 27, because buddies, the skill tree and the later buildings aren't there yet to help. 15% matches the lab's first three months. Each later step re-tunes this number. With the core alone, year one ends around floor 46, not the lab's 81.
- **A 4th to 6th plot changed nothing** in the sim, so there are 3.
- **Homestones pile up** after the 3rd plot, around day 6. About 1,800 are saved by day 90. They wait for the next buildings, whose prices must allow for that.

**Gameplay:** yes. Two pacing targets change:
- **Record cadence** goes from at most 7 days to at most 24 days on 18 of 20 seeds. A slower climb can't keep weekly records, and a target of 7 would block the pace Sam chose.
- **Every stat matters** goes from 1.2 to 1.15 times and is read over 20 seeds. Skipping HP now costs 18%, because the Attack potion makes up for part of it.

All other 7,000-step targets hold. Dead steps are close to the limit, at 39% of 40%. The walk back after a blackout meets its target for the first time since iteration 3.

**Native code:** none. Sam's phone runs a release build without updates, so the playtest needs a new local APK.

**An existing save** keeps its progress and starts with no town and 0 Homestones, with every building its record already reveals. Deep floors get much harder at once (16 times at floor 30), so an old record can stand for a long time.

## Out of scope

Town art, buddies, the Notice Board and other buildings, Rich Soil, Kettle, more stove rings, the other three herbs, the skill tree and healing, notifications for ripe crops, a way to reset the save.

## Choices to confirm

1. The slower pace, with the record target at 24 days.
2. Collecting is automatic, while planting, brewing and drinking are taps.
3. Potions keep running through a blackout and a prestige.

## Capabilities

### New Capabilities
- `hometown`: the town screen, Homestones, buildings, crops, brewing and potions.

### Modified Capabilities
- `delve`: tougher floors below 10, and the card shows Homestones earned.
- `prestige`: a prestige keeps the town.
- `save-data`: version 15.
- `pacing`: the simulated player tends the town, and the two targets above change.

## Impact

New `src/game/hometown.ts` and `src/app/hometown.tsx`; `balance.ts`, `delve.ts`, `report.ts`, `state.ts`, `types.ts`, `simulate.ts`, `scripts/sweep.ts`, `src/hooks/useGame.ts`, the main screen, tests, `roadmap.md` and `decisions.md`. Prototype: `hometown-core/prototype.patch` in the project files.

## As built (2027-01-01)

- Sam approved as proposed. Built as proposed, with the same pacing as the prototype: floor 21.8 on day 30, 35.9 on day 90, and every 7,000-step target of this change holds (see `sweep.md`).
- The Hometown button gets a gold border when something in town can be done (a building to pay for, an empty plot, a potion to brew).
- The prestige button now says that the logbook and the Hometown stay.
