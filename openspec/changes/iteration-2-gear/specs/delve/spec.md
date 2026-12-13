## MODIFIED Requirements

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

### Requirement: Enemies come from enemy types
Every enemy SHALL be an instance of an enemy type. A type has a name, multipliers on the floor's base enemy HP, hit damage and gold, a swing interval in ticks, and chances to dodge the hero's swings and to crit. Floors SHALL cycle through a fixed list of line-ups, each naming the type at every enemy spot. Today there are three types and three line-ups:

| Type | HP | Hit | Gold | Swings | Dodge | Crit |
| --- | --- | --- | --- | --- | --- | --- |
| Rat | ×0.6 | ×0.5 | ×0.6 | every tick | 10% | 0 |
| Goblin | ×1 | ×2 | ×1 | every 2nd tick | 0 | 10% |
| Ogre | ×2.2 | ×5 | ×2.5 | every 4th tick | 0 | 0 |

Line-ups: floors 1, 4, 7 … have Rat, Goblin, Rat; floors 2, 5, 8 … have Goblin, Rat, Goblin; floors 3, 6, 9 … have Rat, Goblin, Ogre. The floor 1 base enemy has 12 HP, hits for 2 and pays 4 gold, and grows 26% in HP, 22% in hit damage and 20% in gold per floor.

#### Scenario: Floor 1's first enemy
- **GIVEN** the floor 1 base enemy has 12 HP, hits for 2 and pays 4 gold
- **WHEN** the hero meets the first enemy on floor 1
- **THEN** it is a Rat with 7 HP that hits for 1 every tick, pays 2 gold and dodges 10% of the hero's swings

#### Scenario: Goblin matches today's enemy
- **GIVEN** the floor 1 base enemy has 12 HP, hits for 2 and pays 4 gold
- **WHEN** the hero meets the Goblin in the middle of floor 1
- **THEN** it has 12 HP and pays 4 gold like the base enemy, and hits for 4 every 2nd tick (the same damage over a fight as the base enemy, in bigger hits), 10% of them crits for 8

#### Scenario: Every third floor ends with an Ogre
- **WHEN** the hero meets the last enemy on floor 3
- **THEN** it is an Ogre with 2.2 times the floor's base HP, hitting for 5 times the base hit every 4th tick

#### Scenario: A type scales the floor's numbers
- **GIVEN** an enemy type with ×2 HP, ×0.5 hit and ×3 gold (a test type, not in the game)
- **WHEN** it stands on a floor where the base enemy has 20 HP, hits for 4 and pays 6 gold
- **THEN** it has 40 HP, hits for 2 and pays 18 gold (each rounded, never below 1)

### Requirement: Each walk produces a report
Each batch of credited steps SHALL produce a report of what happened: steps, starting and ending floor, deepest floor reached, floors cleared, enemies defeated, gold earned, blackouts and the items dropped, in order.

#### Scenario: Report after a walk
- **GIVEN** the hero is on floor 2
- **WHEN** a sync credits 3,000 steps in which the hero clears 1 floor, beats 4 enemies, earns 30 gold and one enemy drops Wooden Boots
- **THEN** the report has 3,000 steps, 1 floor cleared, floor 3 reached, 4 enemies defeated, 30 gold and Wooden Boots found

### Requirement: The While-you-walked card adds up and is saved
The "While you walked…" card SHALL add up every report with steps since the player last dismissed it, show when it started counting, and be saved with the game so it survives closing the app. Steps, floors cleared, enemies, gold and blackouts are summed and the items found are listed in order; the starting floor is the first report's, the ending floor the latest one's, and the deepest floor the highest. The card names the first three items found and counts the rest ("Found Iron Helm, Copper Boots, Bronze Sword +2 more"). Tapping "Got it" clears the card; prestige also clears it.

#### Scenario: First walk after dismissing
- **GIVEN** there is no card and the hero is on floor 2
- **WHEN** a sync credits 3,000 steps in which the hero clears 1 floor, beats 4 enemies, earns 30 gold and finds nothing
- **THEN** the card shows 3,000 steps, the floor cleared and the floor reached, 4 enemies defeated, +30 gold, the current floor and the time it started counting

#### Scenario: Several opens add up
- **GIVEN** the card shows 3,000 steps, 4 enemies, +30 gold and Wooden Boots found since 8:10
- **WHEN** a later sync credits 2,000 steps with 2 enemies, +25 gold and a Wooden Helm, and the player has not dismissed the card
- **THEN** the card shows 5,000 steps, 6 enemies, +55 gold and "Found Wooden Boots, Wooden Helm" since 8:10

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
