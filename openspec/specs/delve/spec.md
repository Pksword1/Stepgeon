# delve Specification

## Purpose

Turns the player's real-world steps into dungeon progress: the hero walks linear floors, fights the enemies that block the way, earns gold, and blacks out back to floor 1 when HP runs out. This is the core loop that every other system feeds.

## Requirements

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

### Requirement: Enemies block the way
When the hero walks onto an enemy's spot, the hero SHALL stop there and fight it at full HP. Walking steps that would carry the hero past the spot are not lost: the remaining steps become combat rounds.

#### Scenario: Reaching an enemy mid-walk
- **GIVEN** the hero is 10 steps away from the next enemy
- **WHEN** 15 steps are credited
- **THEN** the hero walks 10 steps to the enemy's spot and the other 5 steps are combat rounds

### Requirement: Swings follow each fighter's swing interval
In a fight the hero SHALL swing every N ticks (N = 1 with bare hands, otherwise the worn weapon's interval) and the enemy every M ticks, M being its type's swing interval, counted from the fight's first tick (interval 4: the 4th, 8th, 12th tick …). A hero swing deals Attack damage; an enemy swing deals its hit damage minus the hero's armor, never below 0 (there is no minimum hit). A swing can be dodged (no damage) or be a crit (double damage, before armor), each rolled from the game's saved random numbers in tick order, hero's swing first. Swings on the same tick land together. A fight split across syncs plays out exactly as one. Enemy HP, hit damage and gold grow with floor depth.

#### Scenario: Exchanging blows
- **GIVEN** the hero has Attack 5, 100 HP and no gear, and faces an enemy with 10 HP that hits for 2 every tick and never dodges or crits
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
- **THEN** the enemy swings on that step, the fight's 4th tick, and every dodge and crit comes out the same as if the fight had not been split

#### Scenario: Killing a slow enemy before it swings
- **GIVEN** the hero has Attack 20 and faces an enemy with 30 HP that swings every 4 ticks
- **WHEN** 2 steps are credited
- **THEN** the enemy is defeated and the hero took no damage

#### Scenario: Armor blocks a weak hit completely
- **GIVEN** the hero has 3 armor and faces an enemy that hits for 3
- **WHEN** the enemy swings
- **THEN** the hero loses no HP

#### Scenario: Armor takes a flat amount off
- **GIVEN** the hero has 3 armor and faces an enemy that hits for 10
- **WHEN** the enemy lands a crit
- **THEN** the hero loses 17 HP (20 − 3)

#### Scenario: A heavy weapon swings slowly
- **GIVEN** the hero wears a weapon that swings every 3rd step
- **WHEN** a fight lasts 6 ticks
- **THEN** the hero swings on ticks 3 and 6 only

### Requirement: Beating an enemy pays gold
When an enemy's HP reaches 0, the hero SHALL earn that enemy's gold (boosted by the Greed permanent upgrade) and continue walking with the next step.

#### Scenario: Enemy defeated
- **GIVEN** a floor 1 enemy has 5 HP left and the hero has Attack 5
- **WHEN** 1 step is credited
- **THEN** the enemy is defeated, the hero gains its gold, and the next step is a walking step

### Requirement: HP never heals during a run
The hero's HP SHALL NOT recover from walking, clearing floors, beating enemies or time passing. HP is only refilled by a blackout or a prestige, and raised by buying HP (gold) or Vigor (permanent) upgrades.

#### Scenario: Clearing floors does not heal
- **GIVEN** the hero has 40 of 100 HP
- **WHEN** the hero clears a floor
- **THEN** the hero still has 40 HP

### Requirement: Blackout at 0 HP
When the hero's HP reaches 0, the hero SHALL black out: return to the start of floor 1 with full HP, keeping gold, gold upgrades, permanent upgrades and the deepest floor reached this prestige cycle. Any steps left over continue from floor 1.

#### Scenario: Blacking out
- **GIVEN** the hero is on floor 7 with 2 HP and 50 gold, fighting an enemy with attack 3
- **WHEN** 1 step is credited and the enemy survives
- **THEN** the hero is at distance 0 of floor 1 with full HP, still has 50 gold, and prestige progress (deepest floor 7) is kept

#### Scenario: Mutual knockout
- **GIVEN** the hero and the enemy would both reach 0 HP on the same round
- **WHEN** that round is resolved
- **THEN** the hero earns the enemy's gold first, then blacks out

### Requirement: Bulk resolution matches step-by-step
Crediting N steps at once SHALL give exactly the same state and totals as crediting them one at a time, and SHALL stay fast for a month of steps.

#### Scenario: Same result either way
- **WHEN** 20,000 steps are credited in one batch, and separately one step at a time from the same starting state
- **THEN** both runs end in the same state

### Requirement: Lifetime records
The game SHALL keep lifetime records that never reset, not even on prestige: deepest floor ever reached, total blackouts, total enemies defeated and total steps credited.

#### Scenario: Records survive prestige
- **GIVEN** the record deepest floor is 14 and the player prestiges
- **WHEN** the hero later reaches floor 11
- **THEN** the record deepest floor is still 14

### Requirement: Enemies come from enemy types
Every enemy SHALL be an instance of an enemy type. A type has a name, multipliers on the floor's base enemy HP, hit damage and gold, a swing interval in ticks, and chances to dodge the hero's swings and to crit. Each floor's line-up, naming the type at every enemy spot, SHALL come from its biome (see the biomes spec): each biome has its own three types and three line-ups, cycling from the biome's first floor. The Cellar (floors 1-10) has these three types and line-ups:

| Type | HP | Hit | Gold | Swings | Dodge | Crit |
| --- | --- | --- | --- | --- | --- | --- |
| Rat | ×0.6 | ×0.5 | ×0.6 | every tick | 10% | 0 |
| Goblin | ×1 | ×2 | ×1 | every 2nd tick | 0 | 10% |
| Ogre | ×2.2 | ×5 | ×2.5 | every 4th tick | 0 | 0 |

Line-ups in the Cellar: floors 1, 4, 7 and 10 have Rat, Goblin, Rat; floors 2, 5 and 8 have Goblin, Rat, Goblin; floors 3, 6 and 9 have Rat, Goblin, Ogre. The floor 1 base enemy has 12 HP, hits for 2 and pays 4 gold, and grows 26% in HP, 22% in hit damage and 20% in gold per floor.

#### Scenario: Floor 1's first enemy
- **GIVEN** the floor 1 base enemy has 12 HP, hits for 2 and pays 4 gold
- **WHEN** the hero meets the first enemy on floor 1
- **THEN** it is a Rat with 7 HP that hits for 1 every tick, pays 2 gold and dodges 10% of the hero's swings

#### Scenario: Goblin matches today's enemy
- **GIVEN** the floor 1 base enemy has 12 HP, hits for 2 and pays 4 gold
- **WHEN** the hero meets the Goblin in the middle of floor 1
- **THEN** it has 12 HP and pays 4 gold like the base enemy, and hits for 4 every 2nd tick (the same damage over a fight as the base enemy, in bigger hits), 10% of them crits for 8

#### Scenario: Every third floor ends with an Ogre
- **WHEN** the hero meets the last enemy on floor 3 (in the Cellar)
- **THEN** it is an Ogre with 2.2 times the floor's base HP, hitting for 5 times the base hit every 4th tick

#### Scenario: A type scales the floor's numbers
- **GIVEN** an enemy type with ×2 HP, ×0.5 hit and ×3 gold (a test type, not in the game)
- **WHEN** it stands on a floor where the base enemy has 20 HP, hits for 4 and pays 6 gold
- **THEN** it has 40 HP, hits for 2 and pays 18 gold (each rounded, never below 1)

### Requirement: Each walk produces a report
Each batch of credited steps SHALL produce a report of what happened: steps, starting and ending floor, deepest floor reached, floors cleared, enemies defeated, gold earned (from enemies, chests and sales), blackouts, chests opened, the items found and kept, in order, the number of items sold, the components gathered (from enemies and chests) by kind, and the armor sets completed (a third piece put on by auto-equip), in order.

#### Scenario: Report after a walk
- **GIVEN** the hero is on floor 2
- **WHEN** a sync credits 3,000 steps in which the hero clears 1 floor, beats 4 enemies, opens a chest, earns 30 gold, one enemy drops Wooden Boots and two Rats drop Hide
- **THEN** the report has 3,000 steps, 1 floor cleared, floor 3 reached, 4 enemies defeated, 1 chest, 30 gold, Wooden Boots found and 2 Hide gathered

#### Scenario: A set comes together on a walk
- **GIVEN** the hero wears a Wooden Helm and Wooden Mail and nothing on the feet
- **WHEN** Wooden Boots drop and go on during a walk
- **THEN** the report lists the Wooden set as completed

### Requirement: The While-you-walked card adds up and is saved
The "While you walked…" card SHALL add up every report with steps since the player last dismissed it, show when it started counting, and be saved with the game so it survives closing the app. Steps, floors cleared, enemies, gold, blackouts, chests, items sold and components by kind are summed and the items found, sets completed and logbook entries written are listed in order; the starting floor is the first report's, the ending floor the latest one's, and the deepest floor the highest. The card names the first three items found with their rarity and counts the rest ("Found Rare Iron Helm, Copper Boots, Bronze Sword +2 more"), and says "Opened 2 chests", "Sold 3 items for 12 gold", "Gathered 6 Hide, 4 Scrap, 2 Tusk" "Completed the Iron set (Guard)" when there were any, "Reached the Sunken Crypt" when the deepest floor is in a later biome than the starting floor, and "New in the logbook: Goblin, Old Well, Rare Copper Helm +2 more" (creatures and places first, then items) when entries were written. Tapping "Got it" clears the card; prestige also clears it.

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

### Requirement: Treasure chests on floors
Each time the hero starts a floor (by the stairs, after a blackout, or after prestige) there SHALL be a chance (currently 25%) that a treasure chest stands on it, at a fixed fraction of its length (currently 45%). Walking onto the chest stops the hero there like an enemy, and the next step opens it. A chest holds gold (currently 2 times the floor's base enemy gold, with Greed) and one item, picked evenly from the floor's tier with the chest's rarity odds; a duplicate is sold as for any drop. An opened chest stays open until the hero next starts the floor.

#### Scenario: Opening a chest
- **GIVEN** a chest stands on floor 3 and the hero is 10 steps away from it
- **WHEN** 12 steps are credited
- **THEN** the hero walks 10 steps, spends 1 step opening the chest, gets its gold and item, and walks 1 more step

#### Scenario: Re-walking finds new chests
- **GIVEN** floor 2 had no chest the first time
- **WHEN** the hero blacks out and reaches floor 2 again
- **THEN** a chest may stand on it this time

#### Scenario: A walk ends at a chest
- **GIVEN** the hero is 5 steps from a chest
- **WHEN** 5 steps are credited
- **THEN** the hero stands at the chest, still closed, and the next step opens it
