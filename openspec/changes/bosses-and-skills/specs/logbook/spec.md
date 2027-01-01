# Spec Delta

## ADDED Requirements

### Requirement: Boss entries are written on the first win
The first time a boss is ever beaten, its creature entry SHALL be written for sure, without a roll. It counts like any creature entry and gives the same bonus.

#### Scenario: First Rat King
- **GIVEN** the logbook has no Rat King entry
- **WHEN** the hero beats the Rat King
- **THEN** the entry is written and its kill count is 1

## MODIFIED Requirements

### Requirement: The logbook is a lifetime collection
The game SHALL keep a logbook with three kinds of entries: creatures (one per enemy type, 20 today: 15 enemies and 5 bosses), places (three per biome, 15 today) and items (one per item kind, material and rarity for the first ten materials, Wooden to Dragon: 5 × 10 × 3 = 150). An entry, once written, stays written: blackouts and prestiges never clear the logbook. The logbook also counts how many of each enemy type the hero has beaten, for life.

#### Scenario: Prestige keeps the logbook
- **GIVEN** the logbook has the Rat, Goblin and Old Well entries and 1,204 Rats beaten
- **WHEN** the player prestiges
- **THEN** the logbook still has the same three entries and 1,204 Rats beaten

#### Scenario: Blackout keeps the logbook
- **WHEN** the hero blacks out
- **THEN** no logbook entry or kill count is lost
