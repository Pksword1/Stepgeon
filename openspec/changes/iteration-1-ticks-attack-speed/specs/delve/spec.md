## RENAMED Requirements

- FROM: `### Requirement: Combat rounds are simultaneous`
- TO: `### Requirement: Swings follow each fighter's swing interval`

## MODIFIED Requirements

### Requirement: Each step is one action
Every credited real-world step SHALL be one tick of game time, and each tick SHALL be exactly one action for the hero: a walking tick when no enemy blocks the way, or one tick of combat while an enemy does. Distance on a floor is measured in floor units, and Speed is the number of units the hero walks per tick. Steps are applied in order and none are skipped or carried over unused.

#### Scenario: Walking step
- **GIVEN** the hero is walking with Speed 1.0 at distance 100 of floor 1
- **WHEN** 1 step is credited
- **THEN** the hero is at distance 101

#### Scenario: Combat step
- **GIVEN** the hero is fighting an enemy
- **WHEN** 1 step is credited
- **THEN** one tick of combat passes and the hero does not move

#### Scenario: Invalid step counts
- **WHEN** zero, negative, fractional or non-numeric steps are credited
- **THEN** negative and non-numeric counts are treated as 0, and fractions are rounded down

### Requirement: Linear floors with fixed enemy spots
Each floor SHALL be a straight corridor whose length grows with depth, with the same number of enemies standing at the same fractions of its length on every floor (currently 3 enemies, at 30%, 60% and 90%). Reaching the end of the floor after beating all its enemies takes the hero to the start of the next floor.

#### Scenario: Floors get longer
- **WHEN** comparing floor 1 with floor 10
- **THEN** floor 10 is longer (currently 900 units on floor 1, growing 20% per floor, so floor 10 is about 4,640 units)

#### Scenario: Clearing a floor
- **GIVEN** the hero has beaten every enemy on floor 3
- **WHEN** the hero walks to the end of floor 3
- **THEN** the hero is at distance 0 of floor 4 and the deepest floor reached is at least 4

### Requirement: Swings follow each fighter's swing interval
In a fight the hero SHALL swing every N ticks (N = 1 with bare hands) and the enemy every M ticks, M being its type's swing interval, counted from the fight's first tick (interval 4: the 4th, 8th, 12th tick …). A hero swing deals Attack damage; an enemy swing deals its hit damage. Swings on the same tick land together. A fight split across syncs plays out exactly as one. Enemy HP, hit damage and gold grow with floor depth.

#### Scenario: Exchanging blows
- **GIVEN** the hero has Attack 5 and 100 HP and faces an enemy with 10 HP that hits for 2 every tick
- **WHEN** 1 step is credited
- **THEN** the enemy has 5 HP and the hero has 98 HP

#### Scenario: A slow enemy swings late
- **GIVEN** the hero has Attack 5 and 100 HP and faces an enemy with 30 HP that hits for 14 every 4 ticks
- **WHEN** 3 steps are credited
- **THEN** the enemy has 15 HP and the hero still has 100 HP
- **WHEN** 1 more step is credited
- **THEN** the enemy has 10 HP and the hero has 86 HP

#### Scenario: A fight split across syncs
- **GIVEN** a fight against an enemy that swings every 4 ticks has lasted 3 ticks
- **WHEN** the app is closed and reopened and 1 step is credited
- **THEN** the enemy swings on that step, the fight's 4th tick

#### Scenario: Killing a slow enemy before it swings
- **GIVEN** the hero has Attack 20 and faces an enemy with 30 HP that swings every 4 ticks
- **WHEN** 2 steps are credited
- **THEN** the enemy is defeated and the hero took no damage

### Requirement: Enemies come from enemy types
Every enemy SHALL be an instance of an enemy type. A type has a name, multipliers on the floor's base enemy HP, hit damage and gold, and a swing interval in ticks. Floors SHALL cycle through a fixed list of line-ups, each naming the type at every enemy spot. Today there are three types and three line-ups:

| Type | HP | Hit | Gold | Swings |
| --- | --- | --- | --- | --- |
| Rat | ×0.6 | ×0.5 | ×0.6 | every tick |
| Goblin | ×1 | ×2 | ×1 | every 2nd tick |
| Ogre | ×2.2 | ×5 | ×2.5 | every 4th tick |

Line-ups: floors 1, 4, 7 … have Rat, Goblin, Rat; floors 2, 5, 8 … have Goblin, Rat, Goblin; floors 3, 6, 9 … have Rat, Goblin, Ogre.

#### Scenario: Floor 1's first enemy
- **GIVEN** the floor 1 base enemy has 10 HP, hits for 2 and pays 4 gold
- **WHEN** the hero meets the first enemy on floor 1
- **THEN** it is a Rat with 6 HP that hits for 1 every tick and pays 2 gold

#### Scenario: Goblin matches today's enemy
- **GIVEN** the floor 1 base enemy has 10 HP, hits for 2 and pays 4 gold
- **WHEN** the hero meets the Goblin in the middle of floor 1
- **THEN** it has 10 HP and pays 4 gold like today's enemy, and hits for 4 every 2nd tick: the same damage over a fight, in bigger hits

#### Scenario: Every third floor ends with an Ogre
- **WHEN** the hero meets the last enemy on floor 3
- **THEN** it is an Ogre with 2.2 times the floor's base HP, hitting for 5 times the base hit every 4th tick

#### Scenario: A type scales the floor's numbers
- **GIVEN** an enemy type with ×2 HP, ×0.5 hit and ×3 gold (a test type, not in the game)
- **WHEN** it stands on a floor where the base enemy has 20 HP, hits for 4 and pays 6 gold
- **THEN** it has 40 HP, hits for 2 and pays 18 gold (each rounded, never below 1)
