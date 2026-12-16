# save-data Specification

## Purpose

Keeps the player's progress on the device across app launches and app updates, so an update never wipes a save and a corrupt save never crashes the app.

## Requirements

### Requirement: Every change is saved
The game state SHALL be saved on the device after every change: each sync, purchase and prestige.

#### Scenario: Reopening the app
- **GIVEN** the player bought an upgrade and closed the app
- **WHEN** the app opens again
- **THEN** the upgrade is still there

### Requirement: Saves are versioned and migrated
Each save SHALL carry a version number. A save from an older version SHALL be migrated to the current shape when loaded, keeping as much progress as the new rules allow. The current version is 14. Version 6 adds worn gear, the bag and the items found on the saved card; version 7 adds the player's settings; version 8 adds the Legacy level; version 9 adds item rarity, the current floor's chest, and chests and sales on the saved card; version 10 adds crafting components and components on the saved card; version 11 adds the armor sets completed on the saved card; version 12 adds the Head Start level; version 13 adds the steps walked since the run last reached a new deepest floor; version 14 adds the logbook (entries, kill counts, the steps left to the next place and its own random-number state) and the logbook entries on the saved card.

#### Scenario: Save from the first prototype
- **GIVEN** a version 1 save from the old progress-points loop
- **WHEN** it is loaded
- **THEN** gold, lifetime steps, last sync time and Boots (as Speed levels) are kept, and the hero starts at floor 1

#### Scenario: Save from before per-day step tracking
- **GIVEN** a version 2 save
- **WHEN** it is loaded
- **THEN** all progress is kept with an empty per-day step record

#### Scenario: Save from before the saved card
- **GIVEN** a version 2 or 3 save
- **WHEN** it is loaded
- **THEN** all progress is kept, there is no card, and the save gets a new random seed

#### Scenario: Save from before swing timers
- **GIVEN** a version 2, 3 or 4 save with the hero in the middle of a fight
- **WHEN** it is loaded
- **THEN** all progress is kept, the enemy keeps its HP, and the fight's tick count starts at 0

#### Scenario: Save from before gear
- **GIVEN** a version 5 save on floor 8 with a card showing
- **WHEN** it is loaded
- **THEN** all progress is kept, no gear is worn, the bag is empty and the card lists no items

#### Scenario: Save from before settings
- **GIVEN** a version 6 save with gear worn and items in the bag
- **WHEN** it is loaded
- **THEN** all progress and gear are kept and auto-equip is on

#### Scenario: Save from before Legacy
- **GIVEN** a version 7 save with Might at level 4 and 30 unspent points
- **WHEN** it is loaded
- **THEN** all progress is kept and Legacy is at level 0

#### Scenario: Save from before rarities
- **GIVEN** a version 8 save wearing an Iron Maul with Wooden Boots in the bag and a card showing
- **WHEN** it is loaded
- **THEN** all progress is kept, both items are Common, the current floor has no chest, and the card shows no chests or sales

#### Scenario: Save from before crafting
- **GIVEN** a version 9 save with gear worn and a card showing
- **WHEN** it is loaded
- **THEN** all progress and gear are kept, the hero has no components, and the card shows none gathered

#### Scenario: Save from before armor sets
- **GIVEN** a version 10 save wearing an Iron Helm and Iron Mail with a card showing
- **WHEN** it is loaded
- **THEN** all progress and gear are kept, the hero has the Iron 2-piece bonus at once, and the card lists no sets completed

#### Scenario: Save from before Head Start
- **GIVEN** a version 11 save with Legacy at level 2, 9 unspent points and gear worn
- **WHEN** it is loaded
- **THEN** all progress and gear are kept, Head Start is at level 0, and no kit is handed out

#### Scenario: Gear in a save must fit its slot
- **WHEN** a save says the head slot holds a Wooden Sword, or names an item kind that doesn't exist
- **THEN** the save is treated as invalid and the app starts a fresh game

#### Scenario: Save from before the prestige hint
- **GIVEN** a version 12 save
- **WHEN** it is loaded
- **THEN** all progress is kept and the steps since the run's last new deepest floor start at 0

#### Scenario: Save from before the logbook
- **GIVEN** a version 13 save with 4,000 enemies beaten, gear worn and a card showing
- **WHEN** it is loaded
- **THEN** all progress and gear are kept, the logbook is empty with no kills counted (lifetime records keep the 4,000), and the card lists no logbook entries

### Requirement: Bad saves start a fresh game
A missing, unreadable, invalid or unknown-version save SHALL load as a fresh game instead of crashing.

#### Scenario: Corrupt save
- **WHEN** the saved data is not valid JSON or has a field of the wrong type
- **THEN** the app starts a fresh game
