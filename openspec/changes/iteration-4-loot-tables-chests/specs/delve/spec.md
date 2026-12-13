## ADDED Requirements

### Requirement: Treasure chests on floors
Each time the hero starts a floor (by the stairs, after a blackout, or after prestige) there SHALL be a chance (currently 25%) that a treasure chest stands on it, at a fixed fraction of its length (currently 45%). Walking onto the chest stops the hero there like an enemy, and the next step opens it. A chest holds gold (currently 2 times the floor's base enemy gold, with Greed) and one item, picked evenly from the floor's tier with the chest's rarity odds; a duplicate is sold as for any drop. An opened chest stays open until the hero next starts the floor.

#### Scenario: Opening a chest
- **GIVEN** a chest stands on floor 3 and the hero is 10 steps away from it
- **WHEN** 12 steps are credited
- **THEN** the hero walks 10 steps, spends 1 step opening the chest, gets its gold and item, and walks 1 more step

#### Scenario: Re-walking finds new chests
- **GIVEN** floor 2 had no chest the first time
- **WHEN** the hero blacks out and reaches floor 2 again
- **THEN** a chest may stand on it this time

#### Scenario: A walk ends at a chest
- **GIVEN** the hero is 5 steps from a chest
- **WHEN** 5 steps are credited
- **THEN** the hero stands at the chest, still closed, and the next step opens it

## MODIFIED Requirements

### Requirement: Each walk produces a report
Each batch of credited steps SHALL produce a report of what happened: steps, starting and ending floor, deepest floor reached, floors cleared, enemies defeated, gold earned (from enemies, chests and sales), blackouts, chests opened, the items found and kept, in order, and the number of items sold.

#### Scenario: Report after a walk
- **GIVEN** the hero is on floor 2
- **WHEN** a sync credits 3,000 steps in which the hero clears 1 floor, beats 4 enemies, opens a chest, earns 30 gold and one enemy drops Wooden Boots
- **THEN** the report has 3,000 steps, 1 floor cleared, floor 3 reached, 4 enemies defeated, 1 chest, 30 gold and Wooden Boots found

### Requirement: The While-you-walked card adds up and is saved
The "While you walked…" card SHALL add up every report with steps since the player last dismissed it, show when it started counting, and be saved with the game so it survives closing the app. Steps, floors cleared, enemies, gold, blackouts, chests and items sold are summed and the items found are listed in order; the starting floor is the first report's, the ending floor the latest one's, and the deepest floor the highest. The card names the first three items found with their rarity and counts the rest ("Found Rare Iron Helm, Copper Boots, Bronze Sword +2 more"), and says "Opened 2 chests" and "Sold 3 items for 12 gold" when there were any. Tapping "Got it" clears the card; prestige also clears it.

#### Scenario: First walk after dismissing
- **GIVEN** there is no card and the hero is on floor 2
- **WHEN** a sync credits 3,000 steps in which the hero clears 1 floor, beats 4 enemies, earns 30 gold and finds nothing
- **THEN** the card shows 3,000 steps, the floor cleared and the floor reached, 4 enemies defeated, +30 gold, the current floor and the time it started counting

#### Scenario: Several opens add up
- **GIVEN** the card shows 3,000 steps, 4 enemies, +30 gold, 1 chest and Wooden Boots found since 8:10
- **WHEN** a later sync credits 2,000 steps with 2 enemies, +25 gold, a Wooden Helm and 1 duplicate sold for 1 gold, and the player has not dismissed the card
- **THEN** the card shows 5,000 steps, 6 enemies, +55 gold, 1 chest, "Found Wooden Boots, Wooden Helm" and "Sold 1 item for 1 gold" since 8:10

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
