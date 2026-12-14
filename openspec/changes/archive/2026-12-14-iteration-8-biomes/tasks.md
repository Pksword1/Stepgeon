# Tasks

## 1. Biome rules

- [x] 1.1 Balance: floors per biome (10), the five biomes (id, name, line-ups) and the twelve new enemy types as named data; tests: every biome has three line-ups of three known types, the Cellar's types and numbers are unchanged
- [x] 1.2 Biome for a floor, with repeats and the numeral ("Cellar II" on floor 53); tests for floors 1, 10, 11, 30, 50, 51, 101
- [x] 1.3 Enemy type for a floor and spot comes from its biome, line-ups restarting at the biome's first floor; tests: floors 1-10 match the old roster, floor 11 first enemy is a Spore Bat, floor 23 last is a Wraith, floor 10 and 11 both use the first line-up
- [x] 1.4 Loot tables for the new types (drop chance and component by role, kind weights by biome, Abyss rarity odds); tests: components on floor 13 match Rat / Goblin / Ogre amounts, Ghouls drop Mail most, no table names a kind or component that does not exist
- [x] 1.5 Report and card: "Reached the …" when the deepest floor's biome is later than the starting floor's, also after cards add up; tests: crossing, staying in one biome, crossing then blacking out, a repeated biome

## 2. Screens

- [x] 2.1 Corridor palette per biome (walls, floor, ceiling, seams, torch light), changing with the floor during live play and replays; check in the web preview
- [x] 2.2 New enemy types drawn with their role's shape in their own colours; check each in the web preview
- [x] 2.3 Overlay "<BIOME> · FLOOR n"; card line "Reached the …"

## 3. Pacing and playtest

- [x] 3.1 Sim records the day each biome is first reached; sweep prints it
- [x] 3.2 Run `npm run sweep` (and `npm run simulate` for detail); record before and after for 3.5k, 7k and 12k in `sweep.md`
- [x] 3.3 Confirm the pacing targets hold, or update the pacing spec in this change with the reason
- [x] 3.4 Playtest in the Android emulator: an old save loads unchanged; credit steps to cross floor 10 → 11 and 20 → 21 (colours, overlay, new enemies, card line), and a few walks' worth of fighting in the Caves
- [x] 3.5 Playtest note in this file (what felt right, what felt off); Sam ticks the playtest
- [x] 3.6 `roadmap.md` (iteration 8 done) and `decisions.md` updated
- [x] 3.7 `npm run check` passes

## Playtest note (emulator, 2026-12-14)

Main at d669222 on the PC's dev client (no rebuild). Steps written with Health Connect Toolbox on 2026-12-14 in every :00 and :30 slot from 00:00 to 15:30 not used before (about 158,700 steps credited). Screenshots in `H:\GitHub\Stepgeon\playtest-iteration-8` on the PC.

- A v12 save (floor 3, lifetime deepest 15) loaded unchanged. Pass.
- Cellar purple with warm torches, "CELLAR · FLOOR 3"; Fungal Caves teal with cyan torches, "FUNGAL CAVES · FLOOR 11" in the overlay and status line; Sunken Crypt grey-blue with pale-green torches, "SUNKEN CRYPT · FLOOR 21". Pass.
- Spore Bat (every step), Myconid (every 2), Cave Troll (every 5), Skeleton (every step) and Ghoul (every 2) shown by name in their own colours. The Wraith was not caught on screen (blackouts on floor 23 happened inside big replayed batches). Pass, Wraith covered by tests.
- The card said "Reached the Fungal Caves" and later "Reached the Sunken Crypt" on the walks that crossed, and named no biome otherwise. Replays crossing 10 → 11 and 20 → 21 changed colour with the stairs fade. Pass. No red boxes or JS errors.
- Run: two prestiges (deepest 14, then 20) to get through the Caves, ending on deepest 23 (new lifetime record) with Legacy 5.
- Off: the Caves felt like a wall by hand (fresh runs blacked out on floors 11-14, mostly at Cave Trolls; about 130k steps from floor 11 to 21), though the sim puts the Caves at the same days as Cellar enemies would (see `sweep.md`), so it is the floor-11+ climb more than the new enemies. Spore Bat and Skeleton use the rat shape, tail included, which reads oddly (V3 art). "Reached the Fungal Caves" comes back after every blackout that re-enters the Caves, which can look like a new milestone. Older: the hero always holds a sword (V2).
