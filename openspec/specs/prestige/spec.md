# prestige Specification

## Purpose

Gives long-term progress once a run stalls: after reaching floor 10 the player can return to the surface, giving up gold and gold upgrades for prestige points that buy permanent upgrades, so every later climb is faster and goes deeper.

## Requirements

### Requirement: Prestige unlocks at floor 10
Prestige SHALL be available once the deepest floor reached in the current cycle is at least 10 (the unlock floor). Before that the app shows how far there is to go.

#### Scenario: Locked
- **GIVEN** the deepest floor this cycle is 9
- **WHEN** the player looks for prestige
- **THEN** it is not available and the app says to reach floor 10

#### Scenario: Unlocked after a blackout
- **GIVEN** the hero reached floor 10, then blacked out to floor 1
- **WHEN** the player looks for prestige
- **THEN** it is available, because the deepest floor this cycle is still 10

### Requirement: Points scale with depth
A prestige SHALL pay prestige points that grow with the deepest floor reached this cycle, so going deeper before prestiging pays more (currently floor(4 × 1.4^(deepest − 10)): 4 points at floor 10, 21 at floor 15).

#### Scenario: Deeper pays more
- **WHEN** comparing a prestige at deepest floor 10 with one at deepest floor 15
- **THEN** they pay 4 and 21 points

### Requirement: What a prestige resets
A prestige SHALL reset gold to 0, gold upgrades to level 0, worn gear, the bag and crafting components to empty, the hero to the start of floor 1 with full HP, and the cycle's deepest floor to 1. It SHALL keep prestige points, permanent upgrades, the prestige count and lifetime records. The app asks the player to tap twice to confirm.

#### Scenario: Prestiging
- **GIVEN** the hero has 500 gold, Attack level 6, a Copper Maul and Wooden Boots worn, a Wooden Sword in the bag, 14 Scrap, deepest floor 12 and 2 unspent points
- **WHEN** the player prestiges
- **THEN** gold is 0, Attack is level 0, every slot and the bag are empty, the hero has no components, the hero is on floor 1, unspent points are 2 plus the points paid, and the prestige count goes up by 1

### Requirement: Permanent upgrades
The player SHALL be able to spend prestige points on four permanent upgrades that survive prestige: Might (+20% Attack per level), Vigor (+20% max HP), Stride (+10% Speed) and Greed (+20% enemy gold). Bonuses add up per level and multiply the gold-upgraded stat. The cost of each upgrade rises with its own level (currently ceil(1.6^level): 1, 2, 3, 5, 7, 11 …).

#### Scenario: Buying Might
- **GIVEN** the player has 3 points and Might is at level 0
- **WHEN** the player buys Might
- **THEN** points drop to 2 and Attack is 20% higher

#### Scenario: Not enough points
- **GIVEN** the player has 1 point and the next Vigor level costs 2
- **WHEN** the player tries to buy it
- **THEN** nothing changes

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
