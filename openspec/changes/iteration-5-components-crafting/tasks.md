# Tasks

## 1. Components and crafting rules

- [ ] 1.1 Balance: component per enemy type, drop chance and amount per tier, chest components, recipes by kind, cost growth per tier, Rare/Epic cost multipliers, rarity armor points (all named numbers)
- [ ] 1.2 Component drops on kills and chests, drawn from the saved random numbers; tests (Rats only Hide, amount by tier, chest gives each, bulk = step by step)
- [ ] 1.3 Crafting: cost by kind, tier and rarity; only the deepest tier reached this run; not owned; enough components; crafted item worn, old one to the bag (bag cap applies); tests
- [ ] 1.4 Prestige clears components; blackout keeps them; tests
- [ ] 1.5 Auto-equip compares stats (weapon damage per step with crit; armor, then dodge + crit); tests (Epic Copper Boots beats Bronze Boots, Sword vs Maul)
- [ ] 1.6 Rare/Epic armor pieces get +1/+2 armor; tests (Rare Wooden Mail beats Common)

## 2. Screens and save

- [ ] 2.1 Gear screen Craft section: counts, rarity switch, recipes for the newest tier with stats and cost, Craft button (greyed when short or owned)
- [ ] 2.2 Report and card: components gathered line; tests
- [ ] 2.3 Save version 10; v9 (and older) saves load with no components; tests

## 3. Pacing and playtest

- [ ] 3.1 Sim crafts on every open (best affordable upgrade, rarest first); sweep luck column: items crafted in week 1
- [ ] 3.2 Run `npm run sweep` (and `npm run simulate` for detail); record before and after for 3.5k, 7k and 12k in `sweep.md`
- [ ] 3.3 Confirm the pacing targets hold, or update the pacing spec in this change with the reason
- [ ] 3.4 Playtest in the Android emulator: a few walks' worth of steps, components on the card, craft a Common and a Rare item, auto-equip by stats, v9 save loads
- [ ] 3.5 Playtest note in this file (what felt right, what felt off); Sam ticks the playtest
- [ ] 3.6 `roadmap.md` (iteration 5 done) and `decisions.md` updated
- [ ] 3.7 `npm run check` passes
