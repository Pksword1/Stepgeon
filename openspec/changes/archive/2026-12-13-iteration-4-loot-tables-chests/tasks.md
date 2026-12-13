# Tasks

## 1. Loot rules

- [x] 1.1 Balance: per-enemy-type drop chance, kind weights and rare/epic odds; chest odds; rarity multipliers and points; chest chance, spot and gold; item value; bag cap (all named numbers)
- [x] 1.2 Rarity in item ids and stats (Common ids unchanged); names with rarity; tests for fixed stats per rarity and rarer-is-better
- [x] 1.3 Drops roll the enemy type's chance, kind and rarity; tests (Rats never drop Mauls, Ogres drop more and rarer, floor tier)
- [x] 1.4 Duplicates sell for their value; bag cap sells the weakest (possibly the new item); tests
- [x] 1.5 Auto-equip by tier, then rarity; tests

## 2. Chests

- [x] 2.1 Chest roll on starting a floor (stairs, blackout, prestige); the hero stops at its spot and spends 1 step opening it; gold plus one item; tests (open, walk ends at a chest, re-walk re-rolls, bulk = step by step)
- [x] 2.2 Report and card: chests opened, items sold, sale gold in gold earned; card lines; tests
- [x] 2.3 Timeline chest segment; corridor draws a placeholder chest and the opening; playback tests

## 3. Screens and save

- [x] 3.1 Gear screen and card show rarity word and colour
- [x] 3.2 Settings button moves to the header's left side
- [x] 3.3 Save version 9; v8 (and older) saves load with Common items, no chest, no sales on the card; tests

## 4. Pacing and playtest

- [x] 4.1 Sweep luck columns: chests and sales in the first week
- [x] 4.2 Run `npm run sweep` (and `npm run simulate` for detail); record before and after for 3.5k, 7k and 12k in `sweep.md`
- [x] 4.3 Confirm the pacing targets hold, or update the pacing spec in this change with the reason
- [x] 4.4 Playtest in the Android emulator: a few walks' worth of steps, at least one chest opened, a rare drop and a duplicate sale seen on the card, Gear screen colours
- [x] 4.5 Playtest note in this file (what felt right, what felt off); Sam ticks the playtest
- [x] 4.6 `roadmap.md` (iteration 4 done) and `decisions.md` updated
- [x] 4.7 `npm run check` passes

## Playtest note (emulator, 2026-12-13)

Main at 3b2d21f, dev client already on the emulator (no rebuild), steps written with Health Connect Toolbox (3,000, 5,000 and 10,000-step walks, then short live batches).

- A v8 save loaded as v9 with gear, bag, gold, floor, Legacy and records intact, and no chest. Pass.
- Cards showed "Opened 1 chest" / "Opened 2 chests", "Sold 9 items for 20 gold", and finds like "Found Rare Wooden Sword, Epic Wooden Mail, Rare Wooden Helm +1 more". Pass.
- Chest: gold marker at 45% of the floor bar, "next: a treasure chest", and live in the corridor the hero walked up to the box ("Treasure chest") and opened it ("Opened a chest · +24 gold"). Pass. (A batch over 30 steps plays as a replay, as designed.)
- Gear screen: Rare blue, Epic purple, "Bag · 15 / 30", best first. Settings on the header's left, clear of the Tools bubble. No JS errors or red box. Pass.
- Feel: chests and Rare/Epic finds are a nice surprise; about 7 chests in 31,000 steps, and most walks found something rarer, which feels frequent but not cheap.
- Off: sale gold barely registers (1-2 gold an item; "Sold 9 for 20" against +316 from the walk), so the line is mostly noise. At low tiers rarity often doesn't change the shown stats (Wooden Mail is 1 armor at every rarity). Auto-equip compares tier first, so an Epic Copper Boots (10% dodge) stayed in the bag behind Bronze Boots (7%). After blackouts the card's "Cleared 12 floors, reaching floor 9 … Now on floor 5" reads oddly (already logged card wording).
