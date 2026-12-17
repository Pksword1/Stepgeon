# corridor-view Specification

## Purpose

How the corridor view on the main screen pictures the delve: the hero in their worn gear walking and fighting step by step, live while the app is open and as a short replay of synced walks. It only draws what the delve decided.

## Requirements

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
A treasure chest on the hero's floor SHALL be drawn in the corridor at its spot, in the biome's materials (a domed lid, metal bands and a lock); the hero stops at it, and opening it (the lid tips back, light spills out, coins glint) shows briefly in the live view and the replay.

#### Scenario: Walking up to a chest
- **GIVEN** a chest stands ahead on the current floor
- **WHEN** the hero walks toward it
- **THEN** the chest is drawn ahead, the hero stops at it, and the next step shows it opening

#### Scenario: A chest in the Magma Deep
- **GIVEN** a chest stands ahead on floor 34
- **WHEN** the corridor is shown
- **THEN** the chest is black iron with gold bands

### Requirement: The hero wears their gear
The hero SHALL be drawn as a full figure from behind in what is equipped, slot by slot: a fist, Sword or Maul in the right hand; a hood or Helm; a cloth tunic or Mail (ringed sleeves and pauldrons); cloth wraps or Boots. The weapon's swing SHALL match its kind: a punch bare-handed, a quick swing with a Sword, a heavy overhead swing with a Maul.

#### Scenario: A fresh run with no Head Start
- **GIVEN** the hero wears nothing
- **WHEN** the corridor is shown
- **THEN** the hero has a hood, a cloth tunic, cloth wraps and no weapon, and punches in a fight

### Requirement: Materials, rarity and sets show on the gear
Each piece SHALL take its material's colours (one look per material tier, Wooden to Dragon; tiers past the last keep the last look). Rare pieces SHALL show a blue trim, Epic pieces a violet trim and a soft glow (and a plume on a Helm). A worn set (2 or 3 armor pieces of one material) SHALL show an emblem on the cape in its theme's colour, dim with 2 pieces and bright with 3.

#### Scenario: The Head Start kit
- **GIVEN** the hero wears a Wooden Sword, Wooden Helm, Wooden Mail and Wooden Boots
- **WHEN** the corridor is shown
- **THEN** the sword, helm, pauldrons, sleeves and boots are drawn in wood colours, and the cape shows a bright gold Keen emblem

#### Scenario: Rarity and mixed materials
- **GIVEN** the hero wears a Rare Copper Maul, an Iron Helm, Bronze Mail and Copper Boots
- **WHEN** the corridor is shown
- **THEN** each piece is drawn in its own material's colours, the Maul has a blue trim and gem, and the cape has no emblem

#### Scenario: Past the last material
- **GIVEN** the hero wears a "Dragon +2" Sword
- **WHEN** the corridor is shown
- **THEN** it is drawn with the Dragon look

### Requirement: Walking steps alternate feet
Each shown walking step SHALL lift one foot, left and right in turn.

#### Scenario: Two steps
- **WHEN** two walking steps play
- **THEN** the hero lifts one foot on the first and the other on the second

### Requirement: Gear changes play when they happened
Live play and replays SHALL start with the gear worn when the steps began. When an item found during those steps (an enemy drop or a chest) is put on, the hero SHALL change into it at that point, with a short shine and the line "Put on <item name>". If a replay skips that part with a fade, the hero SHALL come out of the fade in the gear worn at that point.

#### Scenario: A better sword drops during a replay
- **GIVEN** the hero wore a Wooden Sword when a walk began and a Goblin dropped a Copper Sword that went on
- **WHEN** the replay plays
- **THEN** the hero fights with the Wooden Sword up to that Goblin's defeat, then shines, shows "Put on Copper Sword" and walks on with the Copper Sword

#### Scenario: Auto-equip off
- **GIVEN** auto-equip is off and a better item drops
- **WHEN** the replay plays
- **THEN** the hero's gear does not change

### Requirement: At rest the hero wears the saved gear
When nothing is playing the hero SHALL wear the saved gear, so gear changed outside the delve (the Gear screen, crafting, a Head Start) shows at once.

#### Scenario: Swapping on the Gear screen
- **WHEN** the player puts on a Maul on the Gear screen and returns to the main screen
- **THEN** the corridor shows the hero holding the Maul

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
