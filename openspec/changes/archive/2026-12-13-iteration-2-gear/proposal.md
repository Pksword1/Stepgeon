# Iteration 2: Gear drops, armor, dodge and crit

## Why

The hero's only growth is three gold stats, so every walk reads "more numbers". Iteration 2 adds the first things you *find*. Beaten enemies sometimes drop an item, so a walk can come back with a lucky surprise (Sam, 2026-12-13: the chance of a drop adds collection desire that gets you walking). Items bring the three stats that only gear gives (armor, dodge, crit), and weapons have their own swing speed. Sam's rules: item stats are fixed, never rolled (only *whether* and *which* item drops is luck); flat armor with no minimum hit; armor, dodge and crit from gear only; gear resets on prestige; no healing.

## What Changes

- **Four slots:** weapon, head, body, feet. A new **Gear** screen shows what is worn and the bag; tap a bag item to wear it (the worn one goes to the bag). The hero card shows Armor, Dodge and Crit.
- **Drops:** every beaten enemy has a 30% chance to drop an item from its floor's **pool**. A pool is one item of each kind (Sword, Maul, Helm, Mail, Boots) in the floor's material tier: floors 1-4 Wooden, 5-8 Copper, then Bronze, Iron, Steel, Silver, Mithril, Runed, Obsidian, Dragon, Dragon +1 … A drop is always an item the hero doesn't have yet; once they own the whole pool, that floor drops nothing more this run.
- **Fixed stats per item:** attack and armor grow 12% per floor (×1.57 per tier), dodge and crit a point per tier. Examples:

  | Tier | Sword | Maul | Helm | Mail | Boots |
  | --- | --- | --- | --- | --- | --- |
  | Wooden (1-4) | +1 Attack, every step, 5% crit | +12 Attack, every 3rd step, 15% crit | 3% crit | 1 armor | 5% dodge |
  | Iron (13-16) | +5, every step, 5% crit | +47, every 3rd step, 15% crit | 1 armor, 6% crit | 2 armor | 1 armor, 8% dodge |

  A weapon's damage is added to base Attack before the Attack upgrades and Might multiply it. The Sword and the Maul deal about the same per step at first; the Maul pulls ahead deeper down, but wastes more on overkill and lets fast enemies swing more.
- **A dropped item goes straight on** if its slot is empty or it is a higher tier than what is worn (the old one goes to the bag); otherwise it goes to the bag. Nothing to manage after a walk; swapping (say back to a Sword) is optional.
- **Armor** takes a flat amount off every enemy hit, down to 0 (no minimum), so a well-armored hero walks through weak, shallow enemies untouched. **Dodge**: each enemy swing may miss (capped at 40%). **Crit**: each hero swing may deal double, before armor (capped at 50%). All rolled per swing from the saved seed, so a fight split across syncs still plays out exactly as one.
- **Enemies get small amounts:** Rats dodge 10% of swings, Goblins crit 10% of theirs. Ogres stay as they are.
- **Retune** so gear doesn't halve the first week: the floor 1 base enemy has 12 HP (was 10), and enemy growth per floor is HP 26% (was 25%) and hits 22% (was 20%).
- **While you walked** card: "Found Iron Helm, Copper Boots" (first three names, then "+N more").
- **Prestige** also clears worn gear and the bag. Blackouts keep them.
- Save version 5 → 6 (worn gear, bag, items on the card). Older saves start with no gear.

**Split with iteration 4** (loot tables and treasure chests): this change has one drop chance for every enemy and one pool per tier. Iteration 4 keeps per-enemy-type drop tables (different chances and pools per Rat, Goblin, Ogre, rarer items), treasure chests in the corridor, duplicate drops that sell for gold, and a capped inventory.

**Gameplay:** yes. Prototype sweep, 5 seeds, 7,000-step walker unless noted (main → this change):

| Target | Goal | Main | Proposed |
| --- | --- | --- | --- |
| First floor 10 (7k / 3.5k) | day 4-7 / 10-14 | 5.4 / 10.2 | 5.0 / 10.4 |
| First blackout | day 1-2.9 | 2.0 | 2.0 |
| Second climb / first | 0.5-0.7 | 0.67 | 0.72 (just over) |
| Items in the first week (3.5k / 7k / 12k) | none | none | 10 / 18 / 22 |
| Walks of 1,000+ steps that find an item, week 1 | none | none | 39% / 46% / 54% |
| 2. Depth per run (7k / 3.5k) | ≥ 1 / ≥ 0.7 | 2.09 / 0.96 | 3.14 / 1.13 |
| 4. Dead-step share | ≤ 40% | 34% | 39% |
| 5. Walk back d30/60/90 | d60 ≤ 1,000, d90 < d30 | 1,436 / 974 / 634 | 1,343 / 932 / 818 |
| 6. Skipping a stat (Attack / HP / Speed) | ≥ 1.2× | 2.07 / 1.93 / 2.37 | 1.44 / 4.36 / 1.92 |
| 3. Climb back | ≥ 1 day | 0.55 ✗ | 0.38 ✗ |
| 1. Record gap | ≤ 7 days (baseline) | 31 ✗ | 32 ✗ |
| Deepest floor by day 45 (7k) | none | 26 | 33 |

Gear lets runs go deeper (deeper floors drop stronger items), which shortens the climb back; that target already missed and is planned for iterations 3 and 7. Luck varies by seed; the final numbers go in `sweep.md`.

**Pacing spec changes** (with the reason):
- **Walker spread target removed** (Sam, 2026-12-13): the game is single-player and meant to get people walking, so keeping slow and fast walkers within 3× of each other is not a goal. The sweep stops printing it.
- **Walk back** now counts steps until the hero is back at the run's frontier: its deepest floor, or the floor where a full-HP hero blacks out, whichever comes first. With no healing, buying HP between opens tops the hero up, so runs end a floor or two deeper than a fresh full-HP hero can reach, and the old measure failed on most seeds instead of measuring Speed.
- **New target: armor stays shallow.** The best armor that drops on floor F (a full set of its tier) fully blocks no enemy deeper than floor F + 2. Prototype: +2 at most; on floor 20, armor blocks Rats only to floor 10.

**Native code:** none. A new screen in Expo Router, no new package; the dev APK picks it up as an EAS Update.

**Out of scope:** per-enemy-type drop tables, rarities, treasure chests, selling duplicates and a capped inventory (iteration 4); sets (6); gear on the hero sprite (V2); healing of any kind; showing dodges, crits or drops in the corridor animation; card wording after a blackout or mid-fight.

## Capabilities

### New Capabilities
- `gear`: slots, item kinds and tiers, drops, wearing and swapping, armor, dodge and crit.

### Modified Capabilities
- `delve`: armor, dodge and crit in fights; enemy dodge and crit; drops on a kill; the card lists items found; enemy retune.
- `prestige`: also resets gear.
- `save-data`: version 6 (gear), then version 7 (settings: auto-equip switch, added at Sam's ask after the playtest).
- `randomness`: fights and drops draw random numbers.
- `pacing`: walker spread removed; walk-back measured to the frontier; new armor target; "currently" numbers.

## Impact

Game logic (new `gear.ts`, fights and drops in `delve.ts`, balance numbers, save version and migration, prestige), a new Gear route and hero card lines (one game shared by both screens), the card, the simulator (walk-back, items found, armor reach), tests, `roadmap.md` and `decisions.md`, and this change's sweep record. No new dependencies.
