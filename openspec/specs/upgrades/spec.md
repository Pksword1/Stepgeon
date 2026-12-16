# upgrades Specification

## Purpose

Lets the player spend gold on the hero's three stats (Attack, HP, Speed) between walks, so each walk goes deeper than the last. Gold upgrades last until the next prestige.

## Requirements

### Requirement: Three gold upgrades
The player SHALL be able to buy levels of Attack (damage per hero swing), HP (maximum health) and Speed (floor units walked per tick) with gold. Each level multiplies the stat (currently +15% Attack, +15% HP, +29% Speed per level, compounding), on top of permanent upgrade bonuses.

#### Scenario: Buying Attack
- **GIVEN** the hero has Attack 5 at level 0 and enough gold
- **WHEN** the player buys one Attack level
- **THEN** Attack is 5 × 1.15 rounded, and the cost is subtracted from gold

### Requirement: Rising cost per level
The gold cost of the next level SHALL grow with that stat's current level, on the same curve for every stat (currently 10 × 1.4^level, rounded).

#### Scenario: First and second level
- **WHEN** the player looks at a stat at level 0, then at level 1
- **THEN** the costs are 10 gold and 14 gold

### Requirement: Cannot overspend
A purchase the player cannot afford SHALL do nothing. Gold never goes negative.

#### Scenario: Not enough gold
- **GIVEN** the player has 9 gold and the next level costs 10
- **WHEN** the player tries to buy it
- **THEN** nothing changes

### Requirement: HP upgrades raise current HP too
Buying an HP level (or a Vigor permanent level) SHALL raise current HP by the same amount as maximum HP, so the purchase helps the hero right away instead of only after the next blackout. This is not healing: missing HP stays missing.

#### Scenario: Buying HP while hurt
- **GIVEN** the hero has 40 of 100 HP
- **WHEN** the player buys one HP level, raising maximum HP to 115
- **THEN** the hero has 55 of 115 HP

### Requirement: Stats have floors
Attack and maximum HP SHALL always be at least 1 after rounding. Speed MAY be fractional.

#### Scenario: Fractional speed
- **WHEN** the player buys one Speed level from 1.0
- **THEN** Speed is 1.29 and the hero moves 1.29 units per walking tick

### Requirement: Spend all gold
The gold shop SHALL offer a "Spend all gold" action that buys the cheapest affordable stat level again and again (ties go Attack, then HP, then Speed) until no level is affordable, with the same effects as buying each level by hand (an HP level raises current HP too). It is enabled only while at least one level is affordable.

#### Scenario: After a prestige
- **GIVEN** 500 gold and every stat at level 0
- **WHEN** the player taps "Spend all gold"
- **THEN** levels are bought cheapest first until the gold left is below every next cost

#### Scenario: Nothing affordable
- **GIVEN** less gold than every next cost
- **THEN** "Spend all gold" is disabled
