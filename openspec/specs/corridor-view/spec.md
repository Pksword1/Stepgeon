# corridor-view Specification

## Purpose

TBD - created by archiving change v1-corridor-view. Update Purpose after archive.

## Requirements

### Requirement: The corridor shows where the hero is
The main screen SHALL show the hero from behind in a square corridor coloured with the floor's biome palette, matching the saved state: walking with no enemy blocking the way, or facing the enemy being fought. The enemy ahead is drawn as its type once it is close (a Rat, Goblin or Ogre shape for its spot role, in the type's own colours), and an overlay names the biome and the floor and, in a fight, the enemy and how often it swings.

#### Scenario: Opening mid-fight
- **GIVEN** the saved state is a fight with a Goblin on floor 3
- **WHEN** the app opens and no new steps are credited
- **THEN** the corridor shows the hero facing a Goblin, and the overlay reads "Cellar · Floor 3" and "Goblin · hits every 2 steps"

#### Scenario: Deeper biome
- **GIVEN** the saved state is a fight with a Wraith on floor 23
- **WHEN** the app opens
- **THEN** the corridor has the Sunken Crypt's colours, the Wraith is drawn with the heavy shape in its own colours, and the overlay reads "Sunken Crypt · Floor 23"

#### Scenario: Stairs into a new biome during a replay
- **WHEN** a replay takes the stairs from floor 20 to floor 21
- **THEN** the corridor's colours change to the Sunken Crypt's with the fade to the next floor

### Requirement: Steps play as steps
A walking step SHALL be shown as one bob and one stride forward. A combat tick SHALL be shown as a hero swing; an enemy swing SHALL be shown only on the enemy's own swing ticks. Beating an enemy, taking the stairs and a blackout SHALL each be shown (enemy fades out; fade to the next floor; fade to black and back on floor 1).

#### Scenario: An Ogre hits in bursts
- **GIVEN** the hero is fighting an Ogre that swings every 4 ticks
- **WHEN** 8 steps play
- **THEN** the hero swings 8 times and the Ogre hits on the 4th and 8th

### Requirement: Live while the app is open
Steps credited while the app is in the foreground SHALL play at about walking pace (about two steps a second). Steps that arrive while a batch is still playing are queued after it.

#### Scenario: A few steps while looking
- **GIVEN** the app is open on the corridor
- **WHEN** a sync credits 12 walking steps
- **THEN** the hero bobs forward 12 times over about 6 seconds

### Requirement: Sped-up replay of synced walks
When the app opens or returns to the foreground and a sync credits steps, or a single sync credits more steps than live play can show in 15 seconds, the corridor SHALL replay what happened in order in at most 6 seconds, with long walks and fights shortened to a few bobs and swings. If it does not fit, the oldest part SHALL be replaced by one fade naming the floors skipped. Tapping the corridor skips to the end.

#### Scenario: Opening after a long walk
- **GIVEN** the hero was on floor 3 and 6,000 steps were walked with the app closed
- **WHEN** the app opens and the steps are credited
- **THEN** the corridor plays the walk in at most 6 seconds, ending at the hero's current spot, and the card already shows the totals

#### Scenario: Too much to show
- **GIVEN** a sync takes the hero from floor 3 to floor 7
- **WHEN** the replay plays
- **THEN** it starts with one fade "Floor 3 → 6" (or the floors it skips) and plays the last part, including the walk up to the fight it shows

#### Scenario: Skipping
- **WHEN** the player taps the corridor during a replay
- **THEN** it jumps to the hero's current spot

### Requirement: Replay never changes the game
The corridor SHALL only draw what the delve already decided; the replay and live play never change state, gold, HP or the card, and stopping or skipping them loses nothing.

#### Scenario: Leaving during a replay
- **WHEN** the player leaves the app halfway through a replay
- **THEN** the saved state already holds the whole walk, and the next open shows the corridor at the current spot

### Requirement: Chests in the corridor
A treasure chest on the hero's floor SHALL be drawn in the corridor at its spot (placeholder art until V3), the hero stops at it, and opening it shows briefly in the live view and the replay.

#### Scenario: Walking up to a chest
- **GIVEN** a chest stands ahead on the current floor
- **WHEN** the hero walks toward it
- **THEN** the chest is drawn ahead, the hero stops at it, and the next step shows it opening
