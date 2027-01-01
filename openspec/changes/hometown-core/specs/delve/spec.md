# delve Specification Delta

## ADDED Requirements

### Requirement: Floors below 10 are tougher
From floor 11 on, enemy HP and attack SHALL grow an extra 15% per floor, compounding, on top of their normal growth. Floors 1 to 10 and enemy gold are unchanged.

#### Scenario: Floor 10 and floor 12
- **WHEN** comparing enemies with and without the extra growth
- **THEN** floor 10 is the same, and floor 12 has 1.32 times the HP and attack (1.15 twice), before rounding

## MODIFIED Requirements

### Requirement: The While-you-walked card adds up and is saved
The "While you walked…" card SHALL add up every report with steps since the player last dismissed it, show when it started counting, and be saved with the game so it survives closing the app. Steps, floors cleared, enemies, gold, blackouts, chests, items sold, components by kind and Homestones are summed and the items found, sets completed and logbook entries written are listed in order; the starting floor is the first report's, the ending floor the latest one's, and the deepest floor the highest. The card names the first three items found with their rarity and counts the rest ("Found Rare Iron Helm, Copper Boots, Bronze Sword +2 more"), and says "Opened 2 chests", "Sold 3 items for 12 gold", "Gathered 6 Hide, 4 Scrap, 2 Tusk", "Earned 9 Homestones", "Completed the Iron set (Guard)" when there were any, "Reached the Sunken Crypt" when the deepest floor is in a later biome than the starting floor, and "New in the logbook: Goblin, Old Well, Rare Copper Helm +2 more" (creatures and places first, then items) when entries were written. Tapping "Got it" clears the card; prestige also clears it.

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

#### Scenario: Reaching a new biome
- **GIVEN** the card started on floor 18
- **WHEN** the hero reaches floor 22 during the walks it adds up, then blacks out
- **THEN** the card says "Reached the Sunken Crypt"

#### Scenario: Staying in one biome
- **WHEN** a walk starts on floor 12 and its deepest floor is 19
- **THEN** the card names no biome

#### Scenario: New logbook entries on the card
- **WHEN** a walk writes the Goblin entry, finds the Old Well and writes the Wooden Helm entry, and a later walk on the same card writes the Copper Boots entry
- **THEN** the card says "New in the logbook: Goblin, Old Well, Wooden Helm +1 more"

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

#### Scenario: Homestones on the card
- **GIVEN** the card shows "Earned 6 Homestones"
- **WHEN** a later walk earns 3 more
- **THEN** the card says "Earned 9 Homestones"
