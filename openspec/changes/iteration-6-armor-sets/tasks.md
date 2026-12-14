# Tasks

## 1. Set rules

- [x] 1.1 Balance: set themes (Guard, Swift, Keen) and their cycle by tier, 2- and 3-piece bonus numbers (named constants); test the cycle (built: Wooden Keen, Copper Guard, Bronze Swift, Iron Keen, Dragon +1 Guard)
- [x] 1.2 Worn set: the material with the most armor pieces worn, rarity ignored, weapons left out; tests (mixed rarities = 3, weapon not counted, 2+1 split)
- [x] 1.3 Bonuses in the hero's stats: Guard armor (rounded up, at least +1), Swift Speed, Keen dodge and crit under the caps; 3-piece replaces 2-piece; tests for each, plus caps
- [x] 1.4 Swift Speed applies to walking in bulk resolution the same as step by step; test
- [x] 1.5 No HP change: completing or breaking a set leaves current and max HP alone; test
- [x] 1.6 Auto-equip unchanged; test that a better piece breaks a set (Copper set, Bronze Mail drops → 2-piece)

## 2. Screens, card and save

- [x] 2.1 Gear screen: set name on each armor piece, worn-set line with current and full bonus, recipe hint ("Completes the Iron set"); check in the web preview
- [x] 2.2 Report and card: sets completed by auto-equip during a walk, "Completed the Iron set (Guard)"; tests
- [x] 2.3 Save version 11; v10 (and older) saves load with no sets on the card and worn gear counting at once; tests

## 3. Pacing and playtest

- [x] 3.1 Sim: set bonuses in the hero's stats and in armor reach; sweep luck column for week-1 steps with a 2- and 3-piece bonus
- [x] 3.2 Run `npm run sweep` (and `npm run simulate` for detail); record before and after for 3.5k, 7k and 12k in `sweep.md`
- [x] 3.3 Confirm the pacing targets hold (tune the bonuses down if 7k first floor 10 falls below day 3.5), or update the pacing spec in this change with the reason
- [ ] 3.4 Playtest in the Android emulator: a few walks' worth of steps, a set completed on the card, swap a piece on the Gear screen and see the bonus change, craft a piece that completes a set, a v10 save loads
- [ ] 3.5 Playtest note in this file (what felt right, what felt off); Sam ticks the playtest
- [x] 3.6 `roadmap.md` (iteration 6 done) and `decisions.md` updated
- [x] 3.7 `npm run check` passes
