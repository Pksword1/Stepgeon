# logbook Specification

## Purpose

A lifetime collection of the creatures, places and items the hero has met, kept through blackouts and prestige, with small capped bonuses for players who like to collect.

## Requirements

### Requirement: The logbook is a lifetime collection
The game SHALL keep a logbook with three kinds of entries: creatures (one per enemy type, 15 today), places (three per biome, 15 today) and items (one per item kind, material and rarity for the first ten materials, Wooden to Dragon: 5 × 10 × 3 = 150). An entry, once written, stays written: blackouts and prestiges never clear the logbook. The logbook also counts how many of each enemy type the hero has beaten, for life.

#### Scenario: Prestige keeps the logbook
- **GIVEN** the logbook has the Rat, Goblin and Old Well entries and 1,204 Rats beaten
- **WHEN** the player prestiges
- **THEN** the logbook still has the same three entries and 1,204 Rats beaten

#### Scenario: Blackout keeps the logbook
- **WHEN** the hero blacks out
- **THEN** no logbook entry or kill count is lost

### Requirement: Creature entries are written by chance on a kill
Each time the hero beats an enemy, its type's kill count SHALL go up by one, and if the type has no entry yet, the entry is written with a chance that follows the type's role in its biome: quick 4%, middle 6%, heavy 15% (`balance.ts` is the source of truth). A type with an entry rolls nothing.

#### Scenario: Beating a Rat with no Rat entry
- **GIVEN** the logbook has no Rat entry and the quick chance is 4%
- **WHEN** the hero beats a Rat and the logbook's roll is under 4%
- **THEN** the Rat entry is written and the Rat kill count goes up by one

#### Scenario: Already written
- **GIVEN** the logbook has the Ogre entry
- **WHEN** the hero beats an Ogre
- **THEN** only the kill count goes up, and nothing is rolled

#### Scenario: Roughly the chance
- **WHEN** the hero beats 1,000 Goblins with no Goblin entry, rolling each time (a test that clears the entry after every kill)
- **THEN** about 60 of the kills write it

### Requirement: Place entries are found by walking in a biome
Every step the hero walks (not fighting or opening a chest) in a biome that still has places to find SHALL have a chance (1 in 4,000 today) of finding the biome's next place, in a fixed order per biome. Steps in a biome whose three places are all found find nothing. The places are:

| Biome | Places, in the order they are found |
| --- | --- |
| Cellar | Old Well, Wine Racks, Collapsed Stair |
| Fungal Caves | Glowcap Grove, Dripping Grotto, Spore Chimney |
| Sunken Crypt | Drowned Chapel, Bone Gallery, Flooded Ossuary |
| Magma Deep | Obsidian Bridge, Ember Forge, Lava Falls |
| The Abyss | Whispering Rift, Starless Gate, The Last Stair |

A repeated biome ("Cellar II") is the same biome: its steps find the Cellar's places.

#### Scenario: Finding a place
- **GIVEN** the Cellar's Old Well is found and its other two places are not
- **WHEN** the hero walks in the Cellar and a step finds a place
- **THEN** the Wine Racks entry is written

#### Scenario: A biome with every place found
- **GIVEN** all three Cellar places are found
- **WHEN** the hero walks 50,000 steps in the Cellar
- **THEN** no place is found

#### Scenario: Fighting finds nothing
- **WHEN** the hero spends 30 steps fighting an Ogre
- **THEN** those steps never find a place

#### Scenario: Same in bulk as step by step
- **GIVEN** two identical saves
- **WHEN** one is credited 20,000 steps at once and the other 7 steps at a time, and places are found on the way
- **THEN** both find the same places at the same steps and end in the same state

### Requirement: Item entries are written when an item comes to the hero
The item entry for an item's kind, material and rarity SHALL be written the first time such an item comes to the hero: dropped, from a chest, crafted, or from the Head Start kit, whether it is kept or sold as a duplicate. Items of materials past the tenth (Dragon +1 and on) have no entry.

#### Scenario: A sold duplicate still counts
- **GIVEN** the hero wears a Copper Helm and the logbook has no Copper Helm entry (an old save)
- **WHEN** another Copper Helm drops and is sold as a duplicate
- **THEN** the Copper Helm entry is written

#### Scenario: Rarity has its own entry
- **GIVEN** the logbook has the Iron Mail entry
- **WHEN** a Rare Iron Mail drops
- **THEN** the Rare Iron Mail entry is written as a new entry

### Requirement: Entries give small, capped bonuses
Every entry SHALL give a small bonus that lasts for good: each creature entry +1% Attack ("you know its weak spots"), each place entry +1 point on the chance of a chest when a floor starts ("you know where things are hidden"), each item entry +0.2% gold from enemies and chests (`balance.ts` is the source of truth). The bonuses add up within each kind, so a full logbook gives at most +15% Attack, chests on 40% of floor starts instead of 25%, and +30% gold. A bonus applies from the step its entry is written; the chest bonus from the next floor start.

#### Scenario: Bonus from creatures
- **GIVEN** the hero's Attack is 100 before the logbook and the logbook has 4 creature entries
- **THEN** the hero's Attack is 104

#### Scenario: Full logbook
- **WHEN** every entry is written
- **THEN** the hero has +15% Attack, a 40% chest chance and +30% gold, and no further bonus is possible

### Requirement: The Logbook screen
A Logbook screen, opened from a Logbook button under the Gear button on the main screen, SHALL show the bonus totals and how many entries of each kind are written ("Creatures 4/15 · Places 3/15 · Items 37/150"), then one page per biome with its three creatures (name, one-line note, beaten count) and three places (name, one-line note), then the items as a grid of materials by kind with a mark for each rarity found. An unwritten creature shows "???" and its beaten count, so the player sees it is coming; an unwritten place shows "???". Biomes the player has never reached show only their name.

#### Scenario: Opening the logbook
- **GIVEN** the logbook has the Rat and Old Well entries and 37 item entries
- **WHEN** the player opens the Logbook screen
- **THEN** it shows "Attack +1% · Chests +1% · Gold +7.4%", the Cellar page with the Rat's note, "???" for the Goblin (with its beaten count) and the Ogre, the Old Well's note and two unfound places, and 37 marks in the item grid
