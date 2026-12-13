## MODIFIED Requirements

### Requirement: Sync on open, no background work
The app SHALL sync steps when it starts, whenever it returns to the foreground, and every 15 seconds while it stays in the foreground, and SHALL NOT run any background step tracking. Only one sync runs at a time. The 15-second timer stops when the app leaves the foreground.

#### Scenario: Returning to the app
- **GIVEN** the app was in the background while the player walked
- **WHEN** the player brings it to the foreground
- **THEN** a sync runs and the new steps are applied to the delve

#### Scenario: Steps while the app is open
- **GIVEN** the app is in the foreground
- **WHEN** Health Connect receives new steps
- **THEN** they are credited by a sync within about 15 seconds

#### Scenario: In the background
- **WHEN** the app goes to the background
- **THEN** no further syncs run until it is opened or returns to the foreground
