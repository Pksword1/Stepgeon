## ADDED Requirements

### Requirement: Legacy multiplies across all runs
The player SHALL be able to spend prestige points on a fifth permanent upgrade, Legacy, that survives prestige. Its bonus compounds: each level multiplies Attack and max HP by one factor (currently ×1.15) and Speed by a smaller one (currently ×1.03), on top of everything else. Its cost rises with its level from a higher start than the other four (currently 5 × 1.6^level, rounded up: 5, 8, 13, 21 …). A level bought mid-run also raises current HP by the max HP gained.

#### Scenario: Buying Legacy
- **GIVEN** the player has 6 points, Legacy is at level 0, and the hero has 40 Attack, 200 max HP, 150 current HP and Speed 2
- **WHEN** the player buys Legacy
- **THEN** points drop to 1, Attack is 46, max HP is 230, current HP is 180 and Speed is 2.06

#### Scenario: Levels compound
- **WHEN** Legacy is at level 10
- **THEN** Attack and max HP are about 4.05 times and Speed about 1.34 times what they would be at level 0

#### Scenario: Not enough points
- **GIVEN** the player has 7 points and Legacy is at level 1 (next level costs 8)
- **WHEN** the player tries to buy it
- **THEN** nothing changes

#### Scenario: Kept through prestige
- **GIVEN** Legacy is at level 3
- **WHEN** the player prestiges
- **THEN** Legacy is still at level 3 and the fresh hero starts with its bonus
