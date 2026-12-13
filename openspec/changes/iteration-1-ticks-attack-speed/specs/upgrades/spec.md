## MODIFIED Requirements

### Requirement: Three gold upgrades
The player SHALL be able to buy levels of Attack (damage per hero swing), HP (maximum health) and Speed (floor units walked per tick) with gold. Each level multiplies the stat (currently +15% Attack, +15% HP, +29% Speed per level, compounding), on top of permanent upgrade bonuses.

#### Scenario: Buying Attack
- **GIVEN** the hero has Attack 5 at level 0 and enough gold
- **WHEN** the player buys one Attack level
- **THEN** Attack is 5 × 1.15 rounded, and the cost is subtracted from gold

### Requirement: Stats have floors
Attack and maximum HP SHALL always be at least 1 after rounding. Speed MAY be fractional.

#### Scenario: Fractional speed
- **WHEN** the player buys one Speed level from 1.0
- **THEN** Speed is 1.29 and the hero moves 1.29 units per walking tick
