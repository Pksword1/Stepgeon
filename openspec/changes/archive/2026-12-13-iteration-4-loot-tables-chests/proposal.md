# Iteration 4: Loot tables, rarities and treasure chests

## Why

Every enemy drops the same way today: 30% per kill, evenly from the floor's five items. Once the hero owns a tier's five items, nothing drops on its floors at all, and an Ogre is no more exciting to beat than a Rat. Sam wants finding gear to feel like a lucky surprise that keeps you collecting, with item stats still fixed. This iteration gives each enemy its own loot, adds rare finds, puts treasure chests in the corridor, and turns duplicates into gold so a drop is never wasted.

## What Changes

- **Per-enemy loot tables.** Each enemy type gets its own drop chance, its own weights over the five item kinds, and its own odds of a rarer item. Starting numbers (tuned in the build to keep the pacing targets):

  | | Drop chance | Rare / Epic | Mostly drops |
  | --- | --- | --- | --- |
  | Rat | 20% | 8% / 1% | Boots, Helm, Sword (never a Maul) |
  | Goblin | 30% | 12% / 2% | Sword, Helm, Mail, Boots, some Mauls |
  | Ogre | 75% | 25% / 6% | Maul, Mail, some Helms (never a Sword) |
  | Chest | always | 40% / 12% | any kind, evenly |

  Per floor this is about the same number of drops as today (0.9), but Ogre floors are the lucky ones.
- **Rarities: Common, Rare, Epic.** Rarity is part of the item, so a Rare Iron Maul is its own collectible with fixed stats, never rolled. Rare is about half a tier better than Common, Epic about a full tier (attack and armor ×1.25 / ×1.5, plus 2 / 4 points of the item's dodge or crit). Rarity shows as a colour and a word on the Gear screen and the card.
- **Duplicates sell for gold.** Drops no longer skip owned items. A drop the hero already owns is sold on the spot for gold (more for higher tiers and rarities), and the card says "Sold 3 duplicates for 120 gold". This also fixes "own a whole tier, nothing drops".
- **Treasure chests.** Each time the hero starts a floor (stairs, blackout, prestige) there is a 25% chance a chest stands on it, at 45% of its length (between the first two enemies). The hero stops at it and spends 1 step opening it: gold worth about 5 of the floor's enemies, plus one item with chest rarity odds. The corridor draws a simple placeholder chest and the card counts "Opened 2 chests". Blackout re-walks can find new chests, so walking old floors pays a little.
- **Capped bag: 30 items.** When the bag is full, the weakest item (lowest tier, then rarity, oldest first) is sold to make room, which can be the new drop. Manual selling stays after the MVP.
- **Auto-equip** puts a drop on when its slot is empty, or it is a higher tier, or the same tier and a higher rarity.
- Small fix: the Settings button moves to the header's left side, out from under the dev build's Tools bubble.
- Save version 8 → 9 (rarity in item ids, the floor's chest, sales on the card). Old items load as Common.

**Gameplay:** yes. Targets it may move: first floor 10 (day 4-7 / 10-14), first blackout (day 1-2), every stat matters, armor reach (≤ +2, rarer armor reaches further), record gap and depth per run (more gold and stronger gear). The sweep's luck columns gain chests and sales. Before numbers (main): 7k first10 d5.0, blackout d2.0, gap 5d, depth/run 12.8, dead 30%, armor reach +2, week-1 items 18.0. After numbers go in `sweep.md`. Walk-back and re-walk goals are left alone (Sam wants to discuss them first).

**Native code:** none. Placeholder chest drawn with the existing Skia code; the dev APK picks it up as an EAS Update.

**Out of scope:** crafting components (iteration 5), breaking items down, a manual sell button, random events (banes and boons), new item kinds or named unique items, sets (iteration 6), biome loot (iteration 8), proper chest art (V3), re-walk tuning, card wording fixes.

## As built (2026-12-13)

- Sam approved as written, with rarity as Common / Rare / Epic grades.
- Tuned in the build (see `sweep.md`): sale value is 0.25 × the base enemy gold on the tier's first floor (Common Wooden 1 gold, Rare 3, Epic 8), chest gold 2× the floor's base enemy gold, and chest odds 30% Rare / 8% Epic. The proposal's numbers (sale ×2, chest gold ×5, 40% / 12%) brought the 7,000-step first floor 10 to day 3.4. Enemy loot tables, rarity stats, the chest chance and spot, and the bag cap are as proposed.
- **Sam's answer (2026-12-13):** chests and rarer loot bring the 3,500-step first floor 10 to day 8.2 (target 10-14). Sam chose to accept this and move the target to day 8-14 rather than make enemies hit harder or tone down the loot. The 7,000-step walker is at day 4.2 (target 4-7).
- After: 7k first10 d4.2, blackout d1.4, second climb / first 0.62 (was 0.72, now within target), gap 6d, depth/run 12.9, dead 31%, armor reach +2 with Epic sets; walk-back still a known miss.
- The Gear screen sorts the bag best first and shows "Bag · n / 30"; the floor bar marks a chest in gold and says "next: a treasure chest".

## Capabilities

### New Capabilities

### Modified Capabilities
- `gear`: loot tables per enemy type, rarities, duplicates sold, capped bag, auto-equip by tier then rarity.
- `delve`: treasure chests on floors; the report counts chests, sales and sale gold.
- `randomness`: chest and rarity rolls.
- `corridor-view`: chests in the corridor.
- `save-data`: version 9.
- `pacing`: 3,500-step first floor 10 range moves to day 8-14; luck columns add chests and sales; armor reach measured with Epic sets.

## Impact

`balance.ts` (loot tables, rarity numbers, chest and bag numbers), `gear.ts`, `delve.ts`, `timeline.ts` and the corridor playback and drawing, report and card, Gear screen, header, save migration, simulator luck columns, tests, `roadmap.md` and `decisions.md`.
