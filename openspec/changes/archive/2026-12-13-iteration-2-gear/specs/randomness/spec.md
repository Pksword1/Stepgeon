## REMOVED Requirements

### Requirement: Randomness does not change today's game
**Reason**: Dodge, crit and item drops (iteration 2) are the first rules that draw random numbers.
**Migration**: Fights and drops draw from the saved random state as the delve and gear specs describe; nothing else does yet.

## ADDED Requirements

### Requirement: Only fights and drops roll dice
Dodge, crit and drop rolls SHALL be the only random draws. A swing with no chance to dodge or crit draws nothing, and a kill draws only for its drop, so walking, gold, upgrades, prestige and swapping gear stay deterministic.

#### Scenario: No chances, no draws
- **GIVEN** two saves that differ only in their random state, with no drops and no dodge or crit on either side
- **WHEN** the same steps are credited to each
- **THEN** both end with the same floor, HP, gold and records

#### Scenario: Luck differs between games
- **GIVEN** two new games with different seeds
- **WHEN** the same 3,000 steps are credited to each
- **THEN** they may find different items and end with different HP

#### Scenario: Same seed, same fight
- **GIVEN** two identical saves, one credited 300 steps at once and the other 300 steps one at a time
- **THEN** both end in the same state, random state included
