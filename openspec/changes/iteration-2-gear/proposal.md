# Iteration 2: Gear, armor, dodge and crit

## Why

The hero's only growth is three gold stats, so every walk reads "more numbers". Iteration 2 adds the first things you *find*: a chest at the end of each floor holds an item for one of four slots, and items bring the three stats that only gear gives (armor, dodge, crit) plus weapons with their own swing speed. Sam's rules for this (decisions.md, 2026-12-13): fixed items, never rolled; flat armor with no minimum hit; armor, dodge and crit from gear only; gear resets on prestige; no healing.

## What Changes

- **Four slots:** weapon, head, body, feet. A new **Gear** screen shows what is worn and the bag; tap a bag item to wear it (the worn one goes to the bag). The hero card shows Armor, Dodge and Crit.
- **One chest at the end of every floor**, opened the first time the hero gets past it in a run (not again after a blackout). Slots come in turn: floor 1 weapon, 2 feet, 3 head, 4 body, 5 weapon … Each chest always holds the same item, made from a material tier (Wooden, Copper, Bronze, Iron, Steel, Silver, Mithril, Runed, Obsidian, Dragon, then Dragon +1 …) and a slot. Armor and weapon damage grow 15% per floor of the chest; dodge and crit grow a point per tier.
- **A found item goes straight on**, and the one it replaces goes to the bag, so a walk never wastes a chest and the player can swap back on the Gear screen.
- **Two weapon kinds, alternating:** Sword (adds Attack, swings every step, 5% crit) and Maul (adds about 6× as much, swings every 3rd step, 15% crit). A weapon's damage is added to base Attack before the Attack upgrades and Might multiply it.

  | Chest | Item | Stats |
  | --- | --- | --- |
  | 1 | Wooden Sword | +1 Attack, every step, 5% crit |
  | 2 | Wooden Boots | 1 armor, 5% dodge |
  | 3 | Wooden Helm | 1 armor, 3% crit |
  | 4 | Wooden Mail | 1 armor |
  | 5 | Copper Maul | +10 Attack, every 3rd step, 15% crit |
  | 13 | Iron Maul | +32 Attack, every 3rd step, 15% crit |
  | 17 | Steel Sword | +9 Attack, every step, 5% crit |

- **Armor** takes a flat amount off every enemy hit, down to 0 (no minimum), so a well-armored hero walks through weak, shallow enemies untouched. **Dodge**: each enemy swing may miss (capped at 40%). **Crit**: each hero swing may deal double (capped at 50%). Rolled per swing from the saved seed, so a fight split across syncs still plays out exactly as one.
- **Enemies get small amounts:** Rats dodge 10% of swings, Goblins crit 10% of theirs. Ogres stay as they are.
- **Retune** (enemies get a little tougher so gear doesn't halve the first week): enemy HP growth 25% → 26% per floor, enemy hit growth 20% → 22%.
- **While you walked** card: "Found Iron Helm, Copper Boots" (first three names, then "+N more").
- **Prestige** also clears worn gear and the bag. Blackouts keep them.
- Save version 5 → 6 (worn gear, bag, items on the card). Older saves start with no gear.

**Gameplay:** yes. Prototype sweep, 5 seeds, 7,000-step walker unless noted (main → this change):

| Target | Goal | Main | Proposed |
| --- | --- | --- | --- |
| First floor 10 (7k / 3.5k) | day 4-7 / 10-14 | 5.4 / 10.2 | 5.4 / 10.4 |
| First blackout | day 1-2.9 | 2.0 | 2.0 |
| Second climb / first | 0.5-0.7 | 0.67 | 0.59 |
| 2. Depth per run (7k / 3.5k) | ≥ 1 / ≥ 0.7 | 2.09 / 0.96 | 2.04 / 1.44 |
| 4. Dead-step share | ≤ 40% | 34% | 37% |
| 5. Walk back d30/60/90 | d60 ≤ 1,000, d90 < d30 | 1,436 / 974 / 634 | 1,340 / 1,073 / 886 (just short) |
| 6. Skipping a stat (Attack / HP / Speed) | ≥ 1.2× | 2.07 / 1.93 / 2.37 | 1.67 / 1.44 / 2.00 |
| 7. Walker spread (floor 15) | ≤ 3× | 4.07× ✗ | 5.63× ✗ |
| 3. Climb back | ≥ 1 day | 0.55 ✗ | 0.39 ✗ |
| 1. Record gap | ≤ 7 days (baseline) | 31 ✗ | 51 ✗ |
| Deepest floor by day 45 (7k) | none | 26 | 33 |

Gear lets runs go deeper (a deeper chest is a stronger item), which helps slow walkers' depth per run but widens the gap to fast walkers and shortens the climb back. Both were already missing and are planned for iterations 3 and 7. The final numbers will move a little while building; they go in `sweep.md`.

**Pacing spec changes** (with the reason):
- **Walk back** now counts steps until the hero is back at the run's frontier: its deepest floor, or the floor where a full-HP hero blacks out, whichever comes first. With no healing, buying HP between opens tops the hero up, so runs end a floor or two deeper than a fresh full-HP hero can reach, and the old measure failed on most seeds instead of measuring Speed.
- **New target 8: armor stays shallow.** Armor worn on floor F fully blocks no enemy deeper than floor F + 2. Prototype: +2 at most (floor 5: Rats blocked to floor 7); by floor 20, armor blocks Rats only to floor 12.

**Native code:** none. A new screen in Expo Router, no new package; the dev APK picks it up as an EAS Update.

**Out of scope:** per-enemy loot tables, treasure chests in the corridor, selling duplicates and a capped inventory (iteration 4); sets (6); gear on the hero sprite (V2); healing of any kind; showing dodges and crits in the corridor animation (the fight plays as before); card wording after a blackout or mid-fight.

## Capabilities

### New Capabilities
- `gear`: slots, chest items, wearing and swapping, armor, dodge and crit.

### Modified Capabilities
- `delve`: chests at the end of floors; armor, dodge and crit in fights; enemy dodge and crit; the card lists items found; enemy growth retune.
- `prestige`: also resets gear.
- `save-data`: version 6.
- `randomness`: combat now draws random numbers.
- `pacing`: walk-back measured to the frontier; new armor target; "currently" numbers.

## Impact

Game logic (new `gear.ts`, fights in `delve.ts`, balance numbers, save version and migration, prestige), a new Gear route and hero card lines, the card, the simulator's walk-back, tests, and this change's sweep record. No new dependencies.
