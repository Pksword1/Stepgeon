## ADDED Requirements

### Requirement: Each biome has its own look
Each biome SHALL dress the corridor in its own texture, light and drifting motes: the Cellar brick courses, ceiling beams and wall torches; the Fungal Caves lumpy rock, moss, stalactites, glowing mushrooms and drifting spores; the Sunken Crypt stone blocks, burial niches with skulls, shallow water and green braziers; the Magma Deep basalt with glowing cracks, a lava channel and rising embers; The Abyss no ceiling, glowing floor seams, wall runes, floating wisps and motes. The details SHALL stay in place on the walls as the hero walks past, and the repeated biomes ("Cellar II" onward) SHALL look like the first round. Animated details move only while the corridor plays.

#### Scenario: Walking in the Fungal Caves
- **GIVEN** the hero is walking on floor 13
- **WHEN** the corridor is shown
- **THEN** the walls are lumpy rock with moss at their foot, stalactites hang from the ceiling, and clusters of glowing mushrooms light the way

#### Scenario: A repeated biome
- **GIVEN** the hero is on floor 53 ("Cellar II")
- **WHEN** the corridor is shown
- **THEN** it has the Cellar's brick, beams and torches

### Requirement: Every enemy type has its own figure
Each enemy type SHALL be drawn as its own figure, sized by its spot role: Rat, Spore Bat, Skeleton, Fire Imp and Shade (quick); Goblin, Myconid, Ghoul, Salamander and Horror (middle); Ogre, Cave Troll, Wraith, Magma Golem and Devourer (heavy). Fliers and ghosts (Spore Bat, Fire Imp, Shade, Wraith) hover.

#### Scenario: A Spore Bat
- **GIVEN** the hero is fighting a Spore Bat on floor 12
- **WHEN** the corridor is shown
- **THEN** a bat with beating wings hovers ahead, not a rat

## MODIFIED Requirements

### Requirement: The corridor shows where the hero is
The main screen SHALL show the hero from behind in a square corridor dressed in the floor's biome look (its colours, wall and floor texture, light and drifting motes), matching the saved state: walking with no enemy blocking the way, or facing the enemy being fought. The enemy ahead is drawn as its own type's figure once it is close, sized by its spot role (quick, middle, heavy), and an overlay names the biome and the floor and, in a fight, the enemy and how often it swings.

#### Scenario: Opening mid-fight
- **GIVEN** the saved state is a fight with a Goblin on floor 3
- **WHEN** the app opens and no new steps are credited
- **THEN** the corridor shows the hero facing a Goblin, and the overlay reads "Cellar · Floor 3" and "Goblin · hits every 2 steps"

#### Scenario: Deeper biome
- **GIVEN** the saved state is a fight with a Wraith on floor 23
- **WHEN** the app opens
- **THEN** the corridor has the Sunken Crypt's stone blocks, niches and shallow water, the Wraith is drawn as a hooded floating robe at a heavy enemy's size, and the overlay reads "Sunken Crypt · Floor 23"

#### Scenario: Stairs into a new biome during a replay
- **WHEN** a replay takes the stairs from floor 20 to floor 21
- **THEN** the corridor changes to the Sunken Crypt's look with the fade to the next floor

### Requirement: Chests in the corridor
A treasure chest on the hero's floor SHALL be drawn in the corridor at its spot, in the biome's materials (a domed lid, metal bands and a lock); the hero stops at it, and opening it (the lid tips back, light spills out, coins glint) shows briefly in the live view and the replay.

#### Scenario: Walking up to a chest
- **GIVEN** a chest stands ahead on the current floor
- **WHEN** the hero walks toward it
- **THEN** the chest is drawn ahead, the hero stops at it, and the next step shows it opening

#### Scenario: A chest in the Magma Deep
- **GIVEN** a chest stands ahead on floor 34
- **WHEN** the corridor is shown
- **THEN** the chest is black iron with gold bands
