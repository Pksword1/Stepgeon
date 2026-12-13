## MODIFIED Requirements

### Requirement: Only fights and drops roll dice
Dodge, crit, drop and chest rolls SHALL be the only random draws: whether a beaten enemy drops, the dropped item's kind and rarity, whether a floor has a chest, and the chest item's kind and rarity. A swing with no chance to dodge or crit draws nothing, so walking, gold from enemies, upgrades, prestige and swapping gear stay deterministic.

#### Scenario: No chances, no draws
- **GIVEN** two saves that differ only in their random state, with no drops, no chests and no dodge or crit on either side
- **WHEN** the same steps are credited to each
- **THEN** both end with the same floor, HP, gold and records

#### Scenario: Luck differs between games
- **GIVEN** two new games with different seeds
- **WHEN** the same 3,000 steps are credited to each
- **THEN** they may find different items and chests and end with different HP

#### Scenario: Same seed, same fight
- **GIVEN** two identical saves, one credited 300 steps at once and the other 300 steps one at a time
- **THEN** both end in the same state, random state included
