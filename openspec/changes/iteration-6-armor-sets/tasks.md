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
- [x] 3.4 Playtest in the Android emulator: a few walks' worth of steps, a set completed on the card, swap a piece on the Gear screen and see the bonus change, craft a piece that completes a set, a v10 save loads
- [ ] 3.5 Playtest note in this file (what felt right, what felt off); Sam ticks the playtest
- [x] 3.6 `roadmap.md` (iteration 6 done) and `decisions.md` updated
- [x] 3.7 `npm run check` passes

## Playtest note (emulator, 2026-12-14)

Main at 12a6fe4 on the PC's dev client (no rebuild), steps written with Health Connect Toolbox (3 × 10,000 on 2026-12-14 at 10:00, 12:00 and 13:41).

- A v10 save (floor 6, 3,162 gold, 27 bag items, components, a card) loaded as v11 with everything kept. Pass.
- All 30,000 steps credited; each card looked right. No set was completed by auto-equip in these walks, so the "Completed the … set" line was not seen on screen (covered by unit tests). Partly checked.
- Gear screen: every worn armor piece names its set and theme; the gold set line shows with 2+ pieces ("Bronze set 2/3 · Swift: +10% Speed (3/3: +25% Speed)"); the Rare Bronze Helm recipe said "Completes the Bronze set (Swift)". Pass.
- Swaps: Bronze 2/3 → 3/3 took Speed 2.43 → 2.76 (×1.25 / ×1.10); a full Copper Guard set took armor 2 → 3; a Wooden Keen pair added 3% dodge and crit. Current HP never changed on a swap or a craft. Pass.
- Crafting a Rare Bronze Helm put it on and the set line turned 3/3. Pass. No red boxes or JS errors.
- Off: a bag item that would complete a set gave no sign of it (a Common Bronze Helm sat in the bag while an Epic Copper Helm was worn). Fixed after the playtest: bag rows now show the same set hint as recipes. Logged for later: sets rarely complete by themselves (auto-equip needs a strictly better piece and owned pieces are sold, so a Common Bronze Mail never replaces Wooden Mail of equal armor), so the card line will be rare; Guard is weak on low tiers (a full Copper set adds 1 armor); the bag filled to 30.

