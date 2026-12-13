# Tasks

## 1. Components and crafting rules

- [x] 1.1 Balance: component per enemy type, drop chance and amount per tier, chest components, recipes by kind, cost growth per tier, Rare/Epic cost multipliers, rarity armor points (all named numbers)
- [x] 1.2 Component drops on kills and chests, drawn from the saved random numbers; tests (Rats only Hide, amount by tier, chest gives each, bulk = step by step)
- [x] 1.3 Crafting: cost by kind, tier and rarity; only the deepest tier reached this run; not owned; enough components; crafted item worn, old one to the bag (bag cap applies); tests
- [x] 1.4 Prestige clears components; blackout keeps them; tests
- [x] 1.5 Auto-equip compares armor by stats (armor, then dodge + crit), weapons by tier then rarity; tests (Epic Copper Boots beats Bronze Boots)
- [x] 1.6 Rarity always shows: Mail gets the rarity's points as dodge; tests (Rare Wooden Mail 2% dodge)

## 2. Screens and save

- [x] 2.1 Gear screen Craft section: counts, rarity switch, recipes for the newest tier with stats and cost, Craft button (greyed when short or owned)
- [x] 2.2 Report and card: components gathered line; tests
- [x] 2.3 Save version 10; v9 (and older) saves load with no components; tests

## 3. Pacing and playtest

- [x] 3.1 Sim crafts on every open (best affordable upgrade, rarest first); sweep luck column: items crafted in week 1
- [x] 3.2 Run `npm run sweep` (and `npm run simulate` for detail); record before and after for 3.5k, 7k and 12k in `sweep.md`
- [x] 3.3 Confirm the pacing targets hold, or update the pacing spec in this change with the reason
- [x] 3.4 Playtest in the Android emulator: a few walks' worth of steps, components on the card, craft a Common and a Rare item, auto-equip by stats, v9 save loads
- [ ] 3.5 Playtest note in this file (what felt right, what felt off); Sam ticks the playtest
- [x] 3.6 `roadmap.md` (iteration 5 done) and `decisions.md` updated
- [x] 3.7 `npm run check` passes

## Playtest note (emulator, 2026-12-13)

Branch at f0f0bd2 on the PC's dev client (no rebuild), steps written with Health Connect Toolbox (2 × 10,000 on 2026-12-13 15:30 and 16:00, then 50,000 on 2026-12-12 03:00).

- A v9 save (floor 7, deepest 9, 15 bag items, Legacy 1) loaded as v10 with everything intact and no components. The Craft section read "Craft · Bronze tier", "No components yet", the rarity switch and five Bronze recipes, with "Need more" on all but the owned Bronze Boots. Pass.
- Cards said "Gathered 4 Hide, 9 Scrap, 3 Tusk", then "Gathered 14 Hide, 16 Scrap, 15 Tusk" after the second walk. Pass.
- Crafting a Common Bronze Helm took exactly its recipe, put it on and moved the old helm to the bag; the row then said Owned. A Rare Bronze Mail (87 Scrap) went on with 2 armor and 2% dodge. Pass.
- Rare Wooden/Copper Mail show 2% dodge and Epic 4%; a Rare Copper Mail drop went on over Common Copper Mail by itself. Pass. No red box or JS errors.
- Off: crafting can downgrade (a Common Bronze Helm, 5% crit, replaced a Rare Copper Helm, 6%). Fixed in this change: a recipe that wouldn't beat the worn item says "Not better than your …" in red. Logged for later: Scrap is the bottleneck (about 1.5 per 1,000 steps on floors 1-9; every weapon and Mail needs it) while Hide and Tusk pile up; Rare/Epic Boots cost only Hide, so they come first; "Need more" doesn't say what's missing; the weapon slot still auto-picks by tier, so a Bronze Sword stays on over a Bronze Maul.
