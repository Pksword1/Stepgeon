## MODIFIED Requirements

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
