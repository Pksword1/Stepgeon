# step-sync Specification

## Purpose

Credits the player's real-world steps to the game without any background tracking: on every app open and return to the foreground, the app reads step totals from Health Connect and credits only the steps not yet counted, so steps are never double-counted and never lost.

## Requirements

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

### Requirement: Step source by platform
On Android the step source SHALL be Health Connect, which needs the step read permission. Everywhere else (the web preview) a fake in-memory source SHALL be used, with a "+1000 fake steps" button.

#### Scenario: Web preview
- **WHEN** the app runs in a browser
- **THEN** the fake source is used and the "+1000 fake steps" button is shown

### Requirement: Credit only new steps, per day
Each sync SHALL re-read the full step total of each local calendar day from the day before the last sync through today, and credit only the increase over what was already credited for that day. Today and yesterday are always re-read, so steps that a step app writes to Health Connect late, with their original timestamps, are still credited.

#### Scenario: Two syncs in one day
- **GIVEN** 2,000 steps were credited today
- **WHEN** a later sync reads 5,000 steps for today
- **THEN** 3,000 steps are credited

#### Scenario: Late steps for yesterday
- **GIVEN** yesterday's 6,000 steps were credited and the phone then writes 800 more steps for yesterday
- **WHEN** the next sync runs today
- **THEN** the 800 steps are credited

#### Scenario: Total goes down
- **WHEN** a day's total reads lower than what was already credited
- **THEN** nothing is taken back and nothing more is credited for that day

### Requirement: Whole days are read
Each day SHALL be read to its end, not to the current time, because some step apps write one record over a long span and Health Connect prorates a record that only partly overlaps a query.

#### Scenario: Long record ending later today
- **GIVEN** the step app wrote one record of 4,000 steps from 09:00 to 18:00
- **WHEN** a sync runs at 12:00
- **THEN** all 4,000 steps are credited

### Requirement: First sync and old saves
On the very first sync the app SHALL credit steps from the start of today only. A day with no record of what was credited (first sync, or a save from before per-day tracking) SHALL count from the last sync time instead of the start of the day.

#### Scenario: Fresh install
- **GIVEN** the player walked 3,000 steps yesterday and 1,500 today before installing
- **WHEN** the first sync runs
- **THEN** 1,500 steps are credited

### Requirement: 30-day window
A sync SHALL look back at most 30 days, the history Health Connect gives without extra permission. Steps older than that are not credited.

#### Scenario: Away for six weeks
- **GIVEN** the last sync was 42 days ago
- **WHEN** a sync runs
- **THEN** only steps from the last 30 days are credited

### Requirement: Failed syncs lose nothing
If Health Connect is unavailable, permission is missing, or reading fails, the sync SHALL leave the game state unchanged (no steps credited, last sync time and per-day record not advanced) and report the reason, so the steps are credited by a later successful sync.

#### Scenario: Permission missing
- **GIVEN** the player has not granted step permission
- **WHEN** a sync runs
- **THEN** no steps are credited, the app reports missing permission and offers to ask for it, and granting it triggers a new sync

#### Scenario: Read error
- **WHEN** reading steps throws an error
- **THEN** the state is unchanged and the steps are credited on the next successful sync
