## MODIFIED Requirements

### Requirement: Each walk produces a report
Each batch of credited steps SHALL produce a report of what happened: steps, starting and ending floor, deepest floor reached, floors cleared, enemies defeated, gold earned (from enemies, chests and sales), blackouts, chests opened, the items found and kept, in order, the number of items sold, the components gathered (from enemies and chests) by kind, and the armor sets completed (a third piece put on by auto-equip), in order.

#### Scenario: Report after a walk
- **GIVEN** the hero is on floor 2
- **WHEN** a sync credits 3,000 steps in which the hero clears 1 floor, beats 4 enemies, opens a chest, earns 30 gold, one enemy drops Wooden Boots and two Rats drop Hide
- **THEN** the report has 3,000 steps, 1 floor cleared, floor 3 reached, 4 enemies defeated, 1 chest, 30 gold, Wooden Boots found and 2 Hide gathered

#### Scenario: A set comes together on a walk
- **GIVEN** the hero wears a Wooden Helm and Wooden Mail and nothing on the feet
- **WHEN** Wooden Boots drop and go on during a walk
- **THEN** the report lists the Wooden set as completed

### Requirement: The While-you-walked card adds up and is saved
The "While you walked…" card SHALL add up every report with steps since the player last dismissed it, show when it started counting, and be saved with the game so it survives closing the app. Steps, floors cleared, enemies, gold, blackouts, chests, items sold and components by kind are summed and the items found and sets completed are listed in order; the starting floor is the first report's, the ending floor the latest one's, and the deepest floor the highest. The card names the first three items found with their rarity and counts the rest ("Found Rare Iron Helm, Copper Boots, Bronze Sword +2 more"), and says "Opened 2 chests", "Sold 3 items for 12 gold", "Gathered 6 Hide, 4 Scrap, 2 Tusk" and "Completed the Iron set (Guard)" when there were any. Tapping "Got it" clears the card; prestige also clears it.

#### Scenario: First walk after dismissing
- **GIVEN** there is no card and the hero is on floor 2
- **WHEN** a sync credits 3,000 steps in which the hero clears 1 floor, beats 4 enemies, earns 30 gold and finds nothing
- **THEN** the card shows 3,000 steps, the floor cleared and the floor reached, 4 enemies defeated, +30 gold, the current floor and the time it started counting

#### Scenario: Several opens add up
- **GIVEN** the card shows 3,000 steps, 4 enemies, +30 gold, 1 chest and Wooden Boots found since 8:10
- **WHEN** a later sync credits 2,000 steps with 2 enemies, +25 gold, a Wooden Helm, 3 Scrap and 1 duplicate sold for 1 gold, and the player has not dismissed the card
- **THEN** the card shows 5,000 steps, 6 enemies, +55 gold, 1 chest, "Found Wooden Boots, Wooden Helm" "Sold 1 item for 1 gold" and "Gathered 3 Scrap" since 8:10

#### Scenario: A completed set on the card
- **WHEN** a walk completes the Iron set
- **THEN** the card says "Completed the Iron set (Guard)"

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
