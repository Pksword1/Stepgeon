# Tasks

## 1. Town rules

- [x] 1.1 Balance: Homestone rates, building floors and costs, the two crops, potion strengths, lengths and limits; tests for the cost table and reveal floors
- [x] 1.2 Homestones from steps (saved remainder) and from new run-deepest floors; tests: small syncs equal one big one, no stones for re-climbed floors, none before floor 2
- [x] 1.3 Building: revealed by lifetime floor, paid in Homestones; tests: each building, too few stones, not revealed
- [x] 1.4 Planting and collecting with `now` passed in; tests: ripe and not ripe, a week away pays once, clock set back, Glowcap locked before floor 13
- [x] 1.5 Brewing: batch, tiered Hide cost, shelf limit, collecting; tests for each
- [x] 1.6 Drinking: adds time up to 7,500 steps, two kinds together, never heals; tests for each
- [x] 1.7 "Repeat all"; tests: same crops and potion again, a smaller batch when short, nothing to do

## 2. Dungeon and save

- [x] 2.1 Potions in step resolution, split at the step where one ends; tests: 20,000 steps at once equals 7 at a time with potions ending on the way, for state, report and timeline
- [x] 2.2 Extra 15% enemy HP and attack per floor from floor 11; tests: floor 10 unchanged, floor 12 at 1.15 twice, gold unchanged
- [x] 2.3 Prestige and blackout keep the town and running potions; tests
- [x] 2.4 Homestones on the report and the card, adding up across walks; tests
- [x] 2.5 Save version 15 with migration; tests: a v14 save, an invalid town

## 3. Screens

- [x] 3.1 Hometown screen: Homestones, buildings, next building with its floor, plots and stove with time left, shelf, Drink, "Repeat all"; check in the web preview
- [x] 3.2 Main screen: Hometown button from floor 2 (marked when something is ready), running potions with steps left, boosted stats

## 4. Pacing and playtest

- [x] 4.1 Simulator tends the town; the sweep prints the town columns, the 20-seed depth line, and the every-stat ratios over 20 seeds
- [x] 4.2 Run `npm run sweep` (and `npm run simulate` for detail); record before and after for 3.5k, 7k and 12k in `sweep.md`
- [x] 4.3 Confirm the targets in this change's pacing spec hold, or update them with the reason
- [ ] 4.4 Playtest on Sam's phone for at least a few real walks (new local release APK on the PC): the save loads, the town opens, plant, brew, drink, walk, and see whether potions feel like a choice
- [ ] 4.5 Playtest note in this file (what felt right, what felt off); Sam ticks the playtest
- [x] 4.6 `roadmap.md`, `decisions.md` and `CLAUDE.md` updated
- [x] 4.7 `npm run check` passes
