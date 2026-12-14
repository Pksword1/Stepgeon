## MODIFIED Requirements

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

### Requirement: The While-you-walked card adds up and is saved
The "While you walked…" card SHALL add up every report with steps since the player last dismissed it, show when it started counting, and be saved with the game so it survives closing the app. Steps, floors cleared, enemies, gold, blackouts, chests, items sold and components by kind are summed and the items found and sets completed are listed in order; the starting floor is the first report's, the ending floor the latest one's, and the deepest floor the highest. The card names the first three items found with their rarity and counts the rest ("Found Rare Iron Helm, Copper Boots, Bronze Sword +2 more"), and says "Opened 2 chests", "Sold 3 items for 12 gold", "Gathered 6 Hide, 4 Scrap, 2 Tusk" "Completed the Iron set (Guard)" when there were any, and "Reached the Sunken Crypt" when the deepest floor is in a later biome than the starting floor. Tapping "Got it" clears the card; prestige also clears it.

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
