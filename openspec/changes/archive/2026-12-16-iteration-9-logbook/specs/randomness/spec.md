## MODIFIED Requirements

### Requirement: Only fights and drops roll dice
Dodge, crit, drop and chest rolls, and the logbook's rolls, SHALL be the only random draws: whether a beaten enemy drops an item and the item's kind and rarity, whether it drops its component, whether a floor has a chest, the chest item's kind and rarity, whether a kill writes its creature's entry, and when the next place is found. The logbook draws from its own random-number state, saved with it and started from the game's seed, so its rolls never change what drops or how fights go. A swing with no chance to dodge or crit, and a drop chance of 0 or 1, draw nothing, so walking, gold from enemies, upgrades, crafting, prestige and swapping gear stay deterministic.

#### Scenario: No chances, no draws
- **GIVEN** two saves that differ only in their random state, with no drops, no chests, no dodge or crit on either side and logbook chances of 0
- **WHEN** the same steps are credited to each
- **THEN** both end with the same floor, HP, gold, components and records

#### Scenario: Luck differs between games
- **GIVEN** two new games with different seeds
- **WHEN** the same 3,000 steps are credited to each
- **THEN** they may find different items, components, chests and logbook entries and end with different HP

#### Scenario: Same seed, same fight
- **GIVEN** two identical saves, one credited 300 steps at once and the other 300 steps one at a time
- **THEN** both end in the same state, random states included

#### Scenario: The logbook doesn't change the dice
- **GIVEN** two identical saves, one with logbook chances of 0 and every bonus at 0
- **WHEN** the same 5,000 steps are credited to each
- **THEN** both find the same items and chests and fight the same fights
