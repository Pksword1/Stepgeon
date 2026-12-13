# delve Specification

## Purpose

Turns the player's real-world steps into dungeon progress: the hero walks linear floors, fights the enemies that block the way, earns gold, and blacks out back to floor 1 when HP runs out. This is the core loop that every other system feeds.

## Requirements

### Requirement: Each step is one action
Every credited real-world step SHALL be exactly one action for the hero: a walking step when no enemy blocks the way, or one round of combat while an enemy does. Steps are applied in order and none are skipped or carried over unused.

#### Scenario: Walking step
- **GIVEN** the hero is walking with Speed 1.0 at distance 100 of floor 1
- **WHEN** 1 step is credited
- **THEN** the hero is at distance 101

#### Scenario: Combat step
- **GIVEN** the hero is fighting an enemy
- **WHEN** 1 step is credited
- **THEN** one round of combat is resolved and the hero does not move

#### Scenario: Invalid step counts
- **WHEN** zero, negative, fractional or non-numeric steps are credited
- **THEN** negative and non-numeric counts are treated as 0, and fractions are rounded down

### Requirement: Linear floors with fixed enemy spots
Each floor SHALL be a straight corridor whose length grows with depth, with the same number of enemies standing at the same fractions of its length on every floor (currently 3 enemies, at 30%, 60% and 90%). Reaching the end of the floor after beating all its enemies takes the hero to the start of the next floor.

#### Scenario: Floors get longer
- **WHEN** comparing floor 1 with floor 10
- **THEN** floor 10 is longer (currently 600 units on floor 1, growing 5% per floor)

#### Scenario: Clearing a floor
- **GIVEN** the hero has beaten every enemy on floor 3
- **WHEN** the hero walks to the end of floor 3
- **THEN** the hero is at distance 0 of floor 4 and the deepest floor reached is at least 4

### Requirement: Enemies block the way
When the hero walks onto an enemy's spot, the hero SHALL stop there and fight it at full HP. Walking steps that would carry the hero past the spot are not lost: the remaining steps become combat rounds.

#### Scenario: Reaching an enemy mid-walk
- **GIVEN** the hero is 10 steps away from the next enemy
- **WHEN** 15 steps are credited
- **THEN** the hero walks 10 steps to the enemy's spot and the other 5 steps are combat rounds

### Requirement: Combat rounds are simultaneous
In each combat round the hero SHALL deal Attack damage to the enemy and the enemy SHALL deal its attack damage to the hero at the same time. Enemy HP, attack and gold all grow with floor depth.

#### Scenario: Exchanging blows
- **GIVEN** the hero has Attack 5 and 100 HP and faces a floor 1 enemy with 10 HP and attack 2
- **WHEN** 1 step is credited
- **THEN** the enemy has 5 HP and the hero has 98 HP

### Requirement: Beating an enemy pays gold
When an enemy's HP reaches 0, the hero SHALL earn that enemy's gold (boosted by the Greed permanent upgrade) and continue walking with the next step.

#### Scenario: Enemy defeated
- **GIVEN** a floor 1 enemy has 5 HP left and the hero has Attack 5
- **WHEN** 1 step is credited
- **THEN** the enemy is defeated, the hero gains its gold, and the next step is a walking step

### Requirement: HP never heals during a run
The hero's HP SHALL NOT recover from walking, clearing floors, beating enemies or time passing. HP is only refilled by a blackout or a prestige, and raised by buying HP (gold) or Vigor (permanent) upgrades.

#### Scenario: Clearing floors does not heal
- **GIVEN** the hero has 40 of 100 HP
- **WHEN** the hero clears a floor
- **THEN** the hero still has 40 HP

### Requirement: Blackout at 0 HP
When the hero's HP reaches 0, the hero SHALL black out: return to the start of floor 1 with full HP, keeping gold, gold upgrades, permanent upgrades and the deepest floor reached this prestige cycle. Any steps left over continue from floor 1.

#### Scenario: Blacking out
- **GIVEN** the hero is on floor 7 with 2 HP and 50 gold, fighting an enemy with attack 3
- **WHEN** 1 step is credited and the enemy survives
- **THEN** the hero is at distance 0 of floor 1 with full HP, still has 50 gold, and prestige progress (deepest floor 7) is kept

#### Scenario: Mutual knockout
- **GIVEN** the hero and the enemy would both reach 0 HP on the same round
- **WHEN** that round is resolved
- **THEN** the hero earns the enemy's gold first, then blacks out

### Requirement: Bulk resolution matches step-by-step
Crediting N steps at once SHALL give exactly the same state and totals as crediting them one at a time, and SHALL stay fast for a month of steps.

#### Scenario: Same result either way
- **WHEN** 20,000 steps are credited in one batch, and separately one step at a time from the same starting state
- **THEN** both runs end in the same state

### Requirement: While-you-walked report
Each batch of credited steps SHALL produce a report of what happened: steps, starting and ending floor, deepest floor reached, floors cleared, enemies defeated, gold earned and blackouts. The app shows the latest report with steps as the "While you walked…" card so the player sees the outcome at a glance.

#### Scenario: Report after a walk
- **GIVEN** the hero is on floor 2
- **WHEN** a sync credits 3,000 steps in which the hero clears 1 floor, beats 4 enemies and earns 30 gold
- **THEN** the card shows 3,000 steps, the floor cleared and the floor reached, 4 enemies defeated, +30 gold and the current floor

#### Scenario: No steps, no card
- **WHEN** a sync credits 0 steps
- **THEN** the previous card, if any, stays as it is

#### Scenario: Card is not kept between launches (current behavior)
- **WHEN** the app is closed and opened again with no new steps
- **THEN** no card is shown, because the report is held in memory only

### Requirement: Lifetime records
The game SHALL keep lifetime records that never reset, not even on prestige: deepest floor ever reached, total blackouts, total enemies defeated and total steps credited.

#### Scenario: Records survive prestige
- **GIVEN** the record deepest floor is 14 and the player prestiges
- **WHEN** the hero later reaches floor 11
- **THEN** the record deepest floor is still 14
