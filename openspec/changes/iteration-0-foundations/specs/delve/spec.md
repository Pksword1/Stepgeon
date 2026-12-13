## ADDED Requirements

### Requirement: Enemies come from enemy types
Every enemy SHALL be an instance of an enemy type. A type has a name and multipliers on the floor's enemy HP, attack and gold. Each floor SHALL say which type stands at each enemy spot. Today there is one type, the Goblin, with every multiplier at 1, standing at every spot on every floor, so enemy numbers are exactly the floor's numbers.

#### Scenario: Goblin matches today's enemy
- **GIVEN** the only enemy type is the Goblin at ×1 HP, ×1 attack and ×1 gold
- **WHEN** the hero meets the first enemy on floor 1
- **THEN** it is a Goblin with 10 HP and attack 2 that pays 4 gold, the same as before enemy types existed

#### Scenario: A type scales the floor's numbers
- **GIVEN** an enemy type with ×2 HP, ×0.5 attack and ×3 gold (a test type, not in the game)
- **WHEN** it stands on a floor where the base enemy has 20 HP, attack 4 and 6 gold
- **THEN** it has 40 HP, attack 2 and pays 18 gold (each rounded, never below 1)

### Requirement: Each walk produces a report
Each batch of credited steps SHALL produce a report of what happened: steps, starting and ending floor, deepest floor reached, floors cleared, enemies defeated, gold earned and blackouts.

#### Scenario: Report after a walk
- **GIVEN** the hero is on floor 2
- **WHEN** a sync credits 3,000 steps in which the hero clears 1 floor, beats 4 enemies and earns 30 gold
- **THEN** the report has 3,000 steps, 1 floor cleared, floor 3 reached, 4 enemies defeated and 30 gold

### Requirement: The While-you-walked card adds up and is saved
The "While you walked…" card SHALL add up every report with steps since the player last dismissed it, show when it started counting, and be saved with the game so it survives closing the app. Steps, floors cleared, enemies, gold and blackouts are summed; the starting floor is the first report's, the ending floor the latest one's, and the deepest floor the highest. Tapping "Got it" clears the card; prestige also clears it.

#### Scenario: First walk after dismissing
- **GIVEN** there is no card and the hero is on floor 2
- **WHEN** a sync credits 3,000 steps in which the hero clears 1 floor, beats 4 enemies and earns 30 gold
- **THEN** the card shows 3,000 steps, the floor cleared and the floor reached, 4 enemies defeated, +30 gold, the current floor and the time it started counting

#### Scenario: Several opens add up
- **GIVEN** the card shows 3,000 steps, 4 enemies and +30 gold since 8:10
- **WHEN** a later sync credits 2,000 steps with 2 enemies and +25 gold, and the player has not dismissed the card
- **THEN** the card shows 5,000 steps, 6 enemies and +55 gold since 8:10

#### Scenario: No steps, no change
- **WHEN** a sync credits 0 steps
- **THEN** the card, if any, stays as it is

#### Scenario: Card survives a relaunch
- **GIVEN** the card shows 3,000 steps
- **WHEN** the app is closed and opened again with no new steps
- **THEN** the same card is shown

#### Scenario: Dismissing the card
- **WHEN** the player taps "Got it"
- **THEN** the card disappears and the next sync with steps starts a new card

## REMOVED Requirements

### Requirement: While-you-walked report
**Reason**: Split into "Each walk produces a report" and "The While-you-walked card adds up and is saved"; the card is no longer held in memory only.
**Migration**: The report fields are unchanged; the card's saved and summed behavior replaces the in-memory card.
