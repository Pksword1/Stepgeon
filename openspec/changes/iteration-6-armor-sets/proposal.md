# Iteration 6: Armor sets

## Why

Every armor piece is judged on its own today, so the head, body and feet slots never add up to more than their sum. Sam wants armor sets: wearing enough pieces of one set gives a bonus. That gives crafting a second goal ("craft the Iron Boots to finish the Iron set") and makes keeping an older set over a newer single piece a real choice.

## What Changes

- **A set is the three armor pieces of one material.** Helm, Mail and Boots of the same tier (Wooden, Copper, Bronze …) form that material's set, whatever their rarity. Weapons are not part of any set. Every armor piece shows its set ("Iron set") on the Gear screen. No new items, no new drops: the set comes from the material the item already has.
- **2-piece and 3-piece bonuses.** Each material's set has one of three themes, cycling down the tiers, so sets feel different and an old set can be worth keeping:

  | Theme | Materials | 2 pieces | 3 pieces |
  | --- | --- | --- | --- |
  | Guard | Wooden, Iron, Mithril, Dragon | +25% armor from gear | +50% armor from gear |
  | Swift | Copper, Steel, Runed | +10% Speed | +25% Speed |
  | Keen | Bronze, Silver, Obsidian | +3% dodge and crit | +8% dodge and crit |

  Past Dragon the cycle carries on (Dragon +1 is Swift …). The 3-piece bonus replaces the 2-piece one (they don't stack). Guard's extra armor is rounded up, at least +1. Dodge and crit caps still apply. Numbers are a starting point, tuned in the build against the pacing targets.
- **Only one set counts at a time**, the one with the most pieces worn (three pieces is one material at most; two pieces of one material plus a third of another gives that material's 2-piece bonus).
- **No HP theme.** A max HP bonus that turns on and off when gear changes would either heal the hero (swap pieces to refill HP) or need special rules; left out on purpose.
- **Auto-equip is unchanged.** It still compares each armor piece on its own stats, so a better drop can break a set; the Gear screen shows what the set gives so the player can swap back. Usually a better piece is a newer tier, which starts the next set.
- **Gear screen:** each armor piece names its set; above the armor slots a set line, e.g. "Iron set 2/3 · Guard: +25% armor (3/3: +50%)". The Craft section marks recipes that would add a piece to the worn set ("Completes the Iron set").
- **The card** says "Completed the Iron set (Guard)" when a walk put on the third piece of a set by itself.
- Save version 10 → 11 (sets completed on the card). Old saves load with an empty list; worn gear already counts towards sets as soon as the update loads.

**Gameplay:** yes. Set bonuses make the hero stronger, so they can move first floor 10 (7,000 steps: day 3.5-7, currently 3.8, close to the lower edge), first blackout (day 1-2), second climb (0.5-0.7, currently 0.74, a known miss), every stat matters (a Swift set lowers the cost of skipping Speed), armor reach (≤ +2, Guard adds armor), dead-step share (≤ 40%, Swift adds Speed) and walk-back. Before numbers: main 9c66756 is the iteration 5 "after" sweep (7k first10 d3.8, blackout d2.0, cycle2/first 0.74, gap 6d, depth/run 13.0, dead 29%, every stat 1.32 / 1.32 / 2.32×, armor reach +2). If first floor 10 drops below day 3.5, the build tunes the bonuses down rather than moving the target again. New sweep luck column: share of week-1 steps walked with a 2-piece and with a 3-piece bonus. The sim keeps its gear policy (auto-equip plus its crafting); it does not chase sets.

**Native code:** none. Ships as an EAS Update to the development channel.

**Out of scope:** weapons in sets, named set families that cross materials, set-only items or recipes, auto-equip that weighs set bonuses, an HP or healing set bonus, set looks on the hero (V2), prestige head-start sets (iteration 7), re-walk tuning, the card wording fixes logged in `decisions.md`.

## Capabilities

### New Capabilities
- `armor-sets`: which pieces form a set, the 2- and 3-piece bonuses and their themes, and how they show on the Gear screen.

### Modified Capabilities
- `delve`: the report and card name sets completed during a walk.
- `save-data`: version 11.
- `pacing`: sweep column for time spent with a set bonus; set bonuses count in armor reach.

## Impact

`balance.ts` (set themes and bonus numbers), `gear.ts` (set of an item, active set bonus, `gearStats` adds it) or a new `sets.ts`, `delve.ts` (Speed from a Swift set, set completions in the report), report and card, Gear screen, save migration, simulator column and armor reach, tests, `roadmap.md` and `decisions.md`.

## As built (2026-12-14)

- Sam approved as proposed (material sets, three themes).
- **Theme order changed:** the cycle starts at Keen, so Wooden is Keen, Copper Guard, Bronze Swift, Iron Keen, Steel Guard, Silver Swift … (Dragon +1 is Guard). Wooden armor is only 1, so a Wooden Guard set rounded up to 2 armor and fully blocked enemies down to floor 5 (armor reach +4, target ≤ +2). Guard first and Swift first also left skipping Attack or HP under the 1.2× target over 20 seeds; Keen first meets every target. See `sweep.md`.
- **Guard has no minimum:** the "at least +1 armor" is dropped (it added armor to every 2-piece Guard set). Guard's share is still rounded up.
- Bonus numbers as proposed (Guard +25% / +50% armor, Swift +10% / +25% Speed, Keen +3 / +8 points). First floor 10 unchanged at day 3.8 (7,000) and 6.6 (3,500).
- Recipe hint reads "Completes the Iron set (Keen)" or "Iron set 2/3"; the worn set line is gold on the Gear screen.
