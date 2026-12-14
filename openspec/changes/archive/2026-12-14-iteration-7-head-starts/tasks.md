# Tasks

## 1. Head Start rules

- [x] 1.1 Balance: Head Start costs (2, 4, 8) and kit levels (Wooden Sword; Wooden Helm, Mail, Boots; 12 Scrap, 14 Hide, 4 Tusk) as named data; maxed after the last level; tests for cost and maxed
- [x] 1.2 Kit for a level (adds up the levels, all Common); tests for levels 0 to 3
- [x] 1.3 Prestige: worn gear and components reset to the kit, bag empty; tests at level 0 and level 2
- [x] 1.4 Buying a level pays it out at once (items through auto-equip, duplicates sold, bag cap; components added); tests: bare hero, better worn piece stays on, auto-equip off sends kit to the bag, components add to what's carried
- [x] 1.5 Blackout leaves gear alone (no kit hand-out); test
- [x] 1.6 Can't buy past level 3 or without enough points; tests

## 2. Screens and save

- [x] 2.1 Shop row: level, what each run starts with, next level, cost, "Maxed"; prestige button text; check in the web preview
- [x] 2.2 Save version 12; v11 (and older) saves load at Head Start level 0 with nothing handed out; tests

## 3. Pacing and playtest

- [x] 3.1 Sim buys Head Start with the cheapest-first policy; sweep prints a 20-seed second-climb line for 7,000 steps
- [x] 3.2 Run `npm run sweep` (and `npm run simulate` for detail); record before and after for 3.5k, 7k and 12k in `sweep.md`
- [x] 3.3 Confirm the pacing targets hold (second climb on 20 seeds, climb-back ≥ 1 day), or update the pacing spec in this change with the reason
- [x] 3.4 Playtest in the Android emulator: a v11 save loads; prestige and buy each Head Start level (kit appears at once, then again after the next prestige); a few walks' worth of steps on a kitted run
- [x] 3.5 Playtest note in this file (what felt right, what felt off); Sam ticks the playtest
- [x] 3.6 `roadmap.md` (iteration 7 done) and `decisions.md` updated
- [x] 3.7 `npm run check` passes

## Playtest note (emulator, 2026-12-14)

Main at 37a00e7 on the PC's dev client (no rebuild), steps written with Health Connect Toolbox on 2026-12-14 at 01:00 (25,000), 03:00 (40,000), 05:00 (6,000), 07:00 (40,000), 08:00 (50,000) and 09:00 (3,000).

- A v11 save (floor 3, deepest 10, 4,349 gold, Legacy 1, Rare Bronze set, full bag) loaded with everything kept and saved as v12; the shop showed "Head Start · Lv 0 · Start every run with gear · Next: Wooden Sword · 2 points". Pass.
- Prestige from deepest 15 paid 21 points. Level 1 put the Wooden Sword straight on a bare hero. Level 2 bought mid-run (Rare Copper Maul, Copper Helm, Wooden Boots worn, Wooden Helm in the bag): Wooden Mail went on the empty body slot, the duplicate Helm and Boots sold. Level 3 added 12 Scrap, 14 Hide, 4 Tusk; the row read "… component pouch · Maxed" and greyed out. Prestige text mentions the kit. Pass.
- After the next prestige (deepest 13, +10 points) the run started on floor 1 wearing the full Wooden kit ("Wooden set 3/3 · Keen"), with the pouch and an empty bag. A 3,000-step walk gave a normal card. Pass. No red boxes or JS errors.
- Off: buying a level gives no feedback beyond the row text (items go on and duplicates sell silently); the prestige "Tap again to confirm" stays armed after scrolling away or switching apps (older); the second climb still felt long (Legacy 1, Might 2, Vigor 2: about 90k steps with one blackout to reach deepest 13). The kit only helps the first floors, as the sim said.
