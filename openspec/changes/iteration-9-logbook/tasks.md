# Tasks

## 1. Logbook rules

- [x] 1.1 Balance: creature chances by role, place chance, item tiers, bonus per entry; three places per biome (id, name, note) and a note per enemy type; tests: every biome has three places, every enemy type has a note, place ids are unique
- [x] 1.2 Logbook state: entries, kill counts, steps to the next place, its own random-number state started from the game's seed; tests: a new game starts empty, two seeds give different logbook rolls
- [x] 1.3 Creature entries: kill count on every kill, entry by chance while unwritten (no roll once written); tests: written on a winning roll, no roll when written, about the chance over many kills, a mutual knockout still counts the kill
- [x] 1.4 Place entries: walking steps in a biome with places left count down to the next find, in the biome's order; repeated biomes share places; fights and chest steps never find; tests: finding the next place, nothing in a finished biome, nothing while fighting, "Cellar II" finds Cellar places
- [x] 1.5 Item entries: drops, chests, crafting and the Head Start kit write the entry by kind, material and rarity, kept or sold; none past the tenth material; tests for each source, a sold duplicate, rarity as its own entry, Dragon +1
- [x] 1.6 Bonuses: Attack per creature, Speed per place, gold per item (enemies and chests), from the step the entry is written; tests: each bonus, the cap with a full logbook, a place found mid-walk speeds up the rest of the walk
- [x] 1.7 Bulk equals step by step with places and creatures found on the way (20,000 steps at once vs 7 at a time); the logbook's rolls never change the game's dice (chances 0 vs main gives the same drops and fights)
- [x] 1.8 Prestige and blackout keep the logbook; tests
- [x] 1.9 Report and card: entries written listed in order (creatures and places first), "New in the logbook: … +N more", adding up across walks; tests
- [x] 1.10 Save version 14 with migration (version 13 saves get an empty logbook and no entries on the card); tests for a v13 save and an invalid logbook

## 2. Screens

- [x] 2.1 Logbook screen (button under Gear): bonus totals and counts, a page per biome (creatures with note and beaten count, places with note, "???" until written, unreached biomes name only), item grid by material and kind with a mark per rarity; check in the web preview
- [x] 2.2 Hero stats on the main screen include the logbook bonuses; the card line "New in the logbook: …"

## 3. Pacing and playtest

- [x] 3.1 Sim records logbook entries per day; sweep prints creatures/places/items on days 7, 30, 45 and 90
- [x] 3.2 Run `npm run sweep` (and `npm run simulate` for detail); record before and after for 3.5k, 7k and 12k in `sweep.md`
- [x] 3.3 Confirm the pacing targets hold, or update the pacing spec in this change with the reason
- [ ] 3.4 Playtest in the Android emulator: a v13 save loads with an empty logbook; credit a few walks' worth of steps; check the card line, the Logbook screen, an entry surviving a prestige, and the bonuses in the hero stats
- [ ] 3.5 Playtest note in this file (what felt right, what felt off); Sam ticks the playtest
- [ ] 3.6 `roadmap.md` (iteration 9 done) and `decisions.md` updated
- [x] 3.7 `npm run check` passes
