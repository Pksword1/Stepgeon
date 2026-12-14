# Tasks

## 1. Biome rules

- [ ] 1.1 Balance: floors per biome (10), the five biomes (id, name, line-ups) and the twelve new enemy types as named data; tests: every biome has three line-ups of three known types, the Cellar's types and numbers are unchanged
- [ ] 1.2 Biome for a floor, with repeats and the numeral ("Cellar II" on floor 53); tests for floors 1, 10, 11, 30, 50, 51, 101
- [ ] 1.3 Enemy type for a floor and spot comes from its biome, line-ups restarting at the biome's first floor; tests: floors 1-10 match the old roster, floor 11 first enemy is a Spore Bat, floor 23 last is a Wraith, floor 10 and 11 both use the first line-up
- [ ] 1.4 Loot tables for the new types (drop chance and component by role, kind weights by biome, Abyss rarity odds); tests: components on floor 13 match Rat / Goblin / Ogre amounts, Ghouls drop Mail most, no table names a kind or component that does not exist
- [ ] 1.5 Report and card: "Reached the …" when the deepest floor's biome is later than the starting floor's, also after cards add up; tests: crossing, staying in one biome, crossing then blacking out, a repeated biome

## 2. Screens

- [ ] 2.1 Corridor palette per biome (walls, floor, ceiling, seams, torch light), changing with the floor during live play and replays; check in the web preview
- [ ] 2.2 New enemy types drawn with their role's shape in their own colours; check each in the web preview
- [ ] 2.3 Overlay "<BIOME> · FLOOR n"; card line "Reached the …"

## 3. Pacing and playtest

- [ ] 3.1 Sim records the day each biome is first reached; sweep prints it
- [ ] 3.2 Run `npm run sweep` (and `npm run simulate` for detail); record before and after for 3.5k, 7k and 12k in `sweep.md`
- [ ] 3.3 Confirm the pacing targets hold, or update the pacing spec in this change with the reason
- [ ] 3.4 Playtest in the Android emulator: an old save loads unchanged; credit steps to cross floor 10 → 11 and 20 → 21 (colours, overlay, new enemies, card line), and a few walks' worth of fighting in the Caves
- [ ] 3.5 Playtest note in this file (what felt right, what felt off); Sam ticks the playtest
- [ ] 3.6 `roadmap.md` (iteration 8 done) and `decisions.md` updated
- [ ] 3.7 `npm run check` passes
