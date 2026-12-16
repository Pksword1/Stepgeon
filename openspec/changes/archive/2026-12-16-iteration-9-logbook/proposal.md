# Iteration 9: Logbook

## Why

Biomes (iteration 8) put 15 enemy types and five places in the dungeon, but nothing remembers that the player met them, and a prestige wipes everything except points. The roadmap's last gameplay iteration is the logbook Sam asked for on 2026-12-13: a bestiary of creatures, places and items, filled in by chance as the hero walks and fights, that survives prestige and gives collectors a small reward for filling it.

## What Changes

- **A lifetime logbook with 180 entries, kept through blackouts and prestiges:**
  - **Creatures (15):** one per enemy type. Every kill of a type with no entry has a chance to write it, by the type's role: quick 4%, middle 6%, heavy 15%. The logbook also counts kills per type for life ("Rats beaten: 1,204").
  - **Places (15):** three per biome, found in order (Cellar: Old Well, Wine Racks, Collapsed Stair; Caves: Glowcap Grove, Dripping Grotto, Spore Chimney; Crypt: Drowned Chapel, Bone Gallery, Flooded Ossuary; Magma: Obsidian Bridge, Ember Forge, Lava Falls; Abyss: Whispering Rift, Starless Gate, The Last Stair). Every step walked (not fighting) in a biome with places left has a 1 in 4,000 chance to find the next one. "Cellar II" finds the Cellar's.
  - **Items (150):** one per kind, material and rarity for Wooden to Dragon (5 × 10 × 3). Written the first time such an item comes to the hero: dropped, from a chest, crafted or from the Head Start kit, kept or sold.
- **Small capped bonuses**, one kind per section: each creature **+1% Attack** (max +15%), each place **+1 point of chest chance** (25% → max 40%), each item **+0.2% gold** (max +30%).
- **The logbook rolls its own dice.** It keeps its own random-number state, so writing entries never changes which items drop or how fights go.
- **Logbook screen** (button under Gear on the main screen): bonus totals and counts, one page per biome (creatures with a one-line note and beaten count, places with a note, "???" until written, unreached biomes by name only), and an item grid of materials by kind with a mark per rarity.
- **Card line:** "New in the logbook: Goblin, Old Well, Rare Copper Helm +2 more".
- Save version 13 → 14. Old saves start with an empty logbook.

**What the sim says (prototype, 5 seeds; 20 seeds where noted):** first floor 10 and first blackout don't move (3.5k d6.6, 7k d3.8, blackout d2.0); second climb 0.58 (20 seeds ✓); depth per run 11.2 ✓; climb-back 1.56 days ✓; dead steps 24% ✓; every stat still matters (1.26-1.89×) ✓; walk-back still the known miss. The 7,000-step walker has 3 creatures, 4 places and 29 items by day 7, about 125 of 180 entries by day 30 and nearly all by day 45; the 3,500-step walker 2 creatures by day 7 and most of the book by day 90.

**One target needs a decision: record cadence.** The 5-seed worst gap reads 10 days (✗, was 5). It is one seed in whole days and flips between 5 and 10 with any small change; over 20 seeds the logbook moves the average gap from 4.9 to 5.4 days and the seeds over 7 days from 1 to 2 (main already has one at 8). I propose reading that target over 20 seeds, like the second climb: at most 7 days on at least 18 of 20 seeds.

**Measured and dropped:** +1% Speed per place (the first idea) broke record cadence (9 days) and the every-stat target (never-HP 1.15×); +2 chest points per place broke both too. Item entries without rarity (50) were all written by day 30-45.

**Gameplay:** yes. Targets it can move: first floor 10, second climb, record cadence, depth per run, climb-back, dead steps, every stat matters. New target: the logbook is a long chase (7,000 steps: at least one creature and one place by day 7, not complete by day 30; 3,500: a creature by day 7). The sweep prints logbook counts on days 7, 30, 45 and 90.

**Native code:** none. Ships as an EAS Update to the development channel.

**Out of scope:** bonuses for completing a biome's page, titles or cosmetic rewards, pictures of creatures or places (V3 art), entries for materials past Dragon, filling the logbook from an old save's history, boss entries, random events, notifications.

**Choices to confirm (my picks):** item entries count rarity (150, a longer chase than 50); the three bonus kinds (Attack, chest chance, gold); record cadence judged over 20 seeds.

## Capabilities

### New Capabilities
- `logbook`: the entries, how each kind is written, the bonuses, the Logbook screen.

### Modified Capabilities
- `delve`: the card lists logbook entries written.
- `prestige`: a prestige keeps the logbook.
- `randomness`: the logbook's own rolls and random-number state.
- `save-data`: version 14.
- `pacing`: logbook columns, record cadence over 20 seeds, the long-chase target.

## Impact

New `logbook.ts` (entries, rolls, bonuses); `balance.ts` (chances, bonuses, places per biome, notes); `delve.ts` (kills, places found while walking, bonuses on Attack, gold and chest chance); `gear.ts` and `crafting.ts` (item entries); report and card line; Logbook screen and header button; save migration; simulator and sweep; tests; `roadmap.md` and `decisions.md`. Prototype of the rules and sim: `/mnt/project-files/iteration-9/logbook-prototype.patch` in the project files.

## As built (2026-12-16)

- Sam approved as proposed (180 entries, Attack / chest chance / gold, record cadence over 20 seeds).
- Built as proposed. The Logbook opens from a button under Gear on the main screen; each creature and place has a one-line note; hero Attack on the main screen includes the logbook bonus.
- Sweep after: identical to the prototype. Every 7,000-step target holds except walk-back (known miss); record gap 18/20 seeds at 7 days or less (mean 5.4); second climb 0.58. See `sweep.md`. Web preview of the Logbook screen: `/mnt/project-files/iteration-9/logbook-screen.png` in the project files.
