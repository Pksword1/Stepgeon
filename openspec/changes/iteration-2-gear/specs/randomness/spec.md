## REMOVED Requirements

### Requirement: Randomness does not change today's game
**Reason**: Dodge and crit (iteration 2) are the first rules that draw random numbers.
**Migration**: Combat draws from the saved random state as the delve spec describes; nothing else does yet.

## ADDED Requirements

### Requirement: Only combat rolls dice
Dodge and crit rolls SHALL be the only random draws. A swing with no chance to dodge or crit SHALL draw nothing, so walking, gold, upgrades and prestige stay deterministic, and a fight with no dodge or crit on either side plays out the same for every seed.

#### Scenario: No chances, no draws
- **GIVEN** two saves that differ only in their random state, with no gear, fighting an enemy that never dodges or crits
- **WHEN** the same steps are credited to each
- **THEN** both end with the same floor, HP, gold and records

#### Scenario: Same seed, same fight
- **GIVEN** two identical saves, one credited 300 steps at once and the other 300 steps one at a time
- **THEN** both end in the same state, random state included
