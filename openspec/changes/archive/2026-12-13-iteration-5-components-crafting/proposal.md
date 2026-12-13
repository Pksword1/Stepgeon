# Iteration 5: Components and crafting

## Why

Gear only comes from luck today: whether an enemy drops something, and which kind. A player who wants a Maul, or still has bare feet, can only walk and hope. Sam wants enemies to drop crafting components as well as whole items, and those components to make weapons and armor. Crafting is the planned half of finding gear: luck gives surprises, components give a goal to walk towards ("4 more Hide for Iron Boots").

## What Changes

- **Three components, one per enemy type.** Rats drop **Hide**, Goblins **Scrap**, Ogres **Tusk**. They are plain counts (no tier), kept through blackouts and cleared by prestige like gear. Deeper floors drop more of them.
- **Component drops are their own roll**, next to the item roll, from the enemy type's loot table. Starting numbers (tuned in the build):

  | | Chance | Drops | Amount |
  | --- | --- | --- | --- |
  | Rat | 50% | Hide | the floor's tier (1 on floors 1-4, 2 on 5-8 …) |
  | Goblin | 50% | Scrap | the floor's tier |
  | Ogre | 100% | Tusk | 2 × the floor's tier |
  | Chest | always | the floor's tier of each | |

- **Recipes cost components only, no gold.** Every item kind has a recipe; its cost grows with the tier (Common tier 1 to start: Sword 3 Scrap, Maul 4 Scrap + 2 Tusk, Helm 2 Scrap + 2 Hide, Mail 5 Scrap, Boots 4 Hide). The player picks the rarity: Rare costs 3×, Epic 8×. Crafting makes the same fixed-stat items that drop; nothing is rolled.
- **What can be crafted:** any item of the tier of the deepest floor reached this run, that the hero doesn't already own. A crafted item goes straight on (the player chose it) and the worn one goes to the bag.
- **Craft section on the Gear screen:** component counts, a Common / Rare / Epic switch, the five recipes for the newest tier with their stats and cost, and a Craft button that is greyed out when short or owned.
- **The card** adds a line like "Gathered 6 Hide, 4 Scrap, 2 Tusk".
- **Two iteration 4 leftovers pulled in, because crafting asks the player to compare items and pay extra for rarity:**
  - *Auto-equip compares stats, not tier.* A weapon goes on when it deals more damage per step (Attack over swing time, with crit); armor when it has more armor, then more dodge plus crit. An Epic Copper Boots now beats Bronze Boots.
  - *Rarity shows on low-tier armor.* Rare armor pieces get +1 armor and Epic +2 on top of the ×1.25 / ×1.5, so Rare Wooden Mail is no longer the same 1 armor as Common. Tuned in the build to keep armor reach at +2 or less.
  - Not pulled in: *sale gold too small to notice.* Duplicates still sell for gold as before; breaking items into components is the real answer and comes after the MVP.
- Save version 9 → 10 (component counts; components on the card). Old saves load with none.

**Gameplay:** yes. Crafting adds gear on top of drops, so it can move first floor 10 (day 4-7 / 8-14), first blackout (day 1-2), second climb (0.5-0.7), every stat matters, armor reach (≤ +2), record gap and dead-step share. Before numbers (main 8fab21d): 7k first10 d4.2, blackout d1.4, cycle2/first 0.62, gap 6d, depth/run 12.9, dead 31%, armor reach +2. New sweep column: items crafted in the first week. The sim crafts on every open (the best upgrade it can afford, rarest first). Walk-back and re-walk goals are left alone (Sam wants to discuss them first), although components give re-walked floors a small use.

**Native code:** none. Ships as an EAS Update to the development channel.

**Out of scope:** a gold cost for crafting, breaking items into components, a manual sell button, an inventory with sell-or-salvage, tiered or biome-specific components, items only crafting can make, set bonuses (iteration 6), components as a prestige head start (iteration 7), re-walk tuning, card wording fixes.

## Capabilities

### New Capabilities
- `crafting`: components, recipes, what can be crafted and where the crafted item goes.

### Modified Capabilities
- `gear`: auto-equip compares stats; rarity adds armor; prestige clears components too.
- `delve`: component drops from kills and chests; the report counts components.
- `randomness`: component drop rolls.
- `save-data`: version 10.
- `pacing`: sim crafts; luck column for crafted items.

## Impact

`balance.ts` (component drops, recipes, rarity armor points), `gear.ts` and a new `crafting.ts`, `delve.ts`, report and card, Gear screen, prestige, save migration, simulator policy and luck column, tests, `roadmap.md` and `decisions.md`.

## As built (2026-12-13)

- Sam approved as proposed, with enemy parts (Hide, Scrap, Tusk) as the components.
- Recipes are double the proposal's (Sword 6 Scrap, Maul 8 Scrap + 4 Tusk, Helm 4 Scrap + 4 Hide, Mail 10 Scrap, Boots 8 Hide) and grow ×1.7 a tier (rounded up). Component drops, chest components and the Rare ×3 / Epic ×8 costs are as proposed.
- Auto-equip compares **armor** by stats (armor, then dodge + crit); **weapons** still go by tier, then rarity. Comparing weapons by damage per step put same-tier Mauls on by themselves, which pushed dead steps to 40% and made skipping Attack barely slower (see `sweep.md`).
- Rarity on low-tier armor: instead of +1 / +2 armor (which let a floor-1 Epic set block enemies 10 floors deeper), Mail, the only kind with no dodge or crit, gets the rarity's points as dodge (+2% Rare, +4% Epic).
- **Sam's answer (2026-12-13):** crafting brings the first floor 10 forward (7,000 steps day 3.8, 3,500 day 6.6 on the sweep's seeds; 4.3 and 8.0 over 20 seeds). Sam chose to accept it and move the targets to day 3.5-7 and 6-14, rather than make enemies hit 10% harder or triple the recipe costs.
- After: 7k first10 d3.8, blackout d2.0, cycle2 / first 0.74 (misses 0.5-0.7 on these seeds, 0.70 over 20; known miss, iteration 7), gap 6d, depth/run 13.0, dead 29%, every stat ✓ (1.32 / 1.32 / 2.32×), armor reach +2, 6 crafts in week 1. Walk-back still a known miss.
- The Gear screen's Craft section shows the components, a Common / Rare / Epic switch and the five recipes of the newest tier; buttons read Craft, Owned or Need more.
