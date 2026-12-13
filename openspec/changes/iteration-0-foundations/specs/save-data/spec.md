## MODIFIED Requirements

### Requirement: Saves are versioned and migrated
Each save SHALL carry a version number. A save from an older version SHALL be migrated to the current shape when loaded, keeping as much progress as the new rules allow. The current version is 4, which adds the While-you-walked card and the random-number state.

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
