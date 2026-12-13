# crafting Specification

## Purpose

Crafting components that enemies and chests drop (Hide, Scrap, Tusk), the recipes that turn them into fixed-stat gear, what can be crafted and where the crafted item goes.

## Requirements

### Requirement: Enemies drop components
Each enemy type SHALL drop one kind of crafting component (Rats Hide, Goblins Scrap, Ogres Tusk). Each beaten enemy drops its component with its type's component chance, drawn from the game's saved random numbers, separately from its item roll. The amount grows with the floor's tier (currently the tier for Rats and Goblins, twice the tier for Ogres). Components are counts with no tier. They are kept through blackouts and cleared by prestige.

#### Scenario: A Rat on floor 6
- **GIVEN** the component roll succeeds when a Rat on floor 6 (tier 2) falls
- **THEN** the hero gains 2 Hide and the walk's report counts them

#### Scenario: Ogres always drop
- **WHEN** an Ogre on floor 3 is beaten
- **THEN** the hero gains 2 Tusk

#### Scenario: Blackout keeps components
- **GIVEN** the hero has 12 Hide
- **WHEN** the hero blacks out
- **THEN** the hero still has 12 Hide

### Requirement: Chests hold components
An opened treasure chest SHALL also hold components: currently the floor's tier of each kind.

#### Scenario: A chest on floor 9
- **WHEN** the hero opens a chest on floor 9 (tier 3)
- **THEN** the hero gains 3 Hide, 3 Scrap and 3 Tusk with the chest's gold and item

### Requirement: Recipes cost components only
Every item kind SHALL have a recipe in components, with no gold cost. The cost grows with the item's tier, and a Rare item costs 3 times the Common recipe and an Epic one 8 times (numbers tuned in balance). A crafted item is the same fixed-stat item that can drop; nothing is rolled.

#### Scenario: Wooden recipes
- **WHEN** the player looks at the Common Wooden recipes
- **THEN** a Sword costs 6 Scrap, a Maul 8 Scrap and 4 Tusk, a Helm 4 Scrap and 4 Hide, Mail 10 Scrap and Boots 8 Hide

#### Scenario: Deeper tiers cost more
- **WHEN** the player looks at the Common Copper Boots
- **THEN** they cost 14 Hide (8 × 1.7, rounded up)

#### Scenario: Paying for rarity
- **WHEN** the player switches the recipes to Rare
- **THEN** every cost is 3 times the Common one, and Epic 8 times

### Requirement: What can be crafted
The player SHALL be able to craft any item of the tier of the deepest floor reached in the current run, in any rarity, that the hero doesn't already own (worn or in the bag), when they have the components. Crafting spends the components, puts the item on, and moves the worn one to the bag (where the bag cap applies as for any item).

#### Scenario: Crafting boots
- **GIVEN** the run's deepest floor is 7 (tier 2), the hero has 16 Hide and wears Wooden Boots
- **WHEN** the player crafts Copper Boots for 14 Hide
- **THEN** the hero has 2 Hide, wears Copper Boots, and the Wooden Boots are in the bag

#### Scenario: Not deep enough
- **GIVEN** the run's deepest floor is 7
- **THEN** no Bronze (tier 3) recipe can be crafted

#### Scenario: Already owned
- **GIVEN** a Copper Sword is in the bag
- **THEN** the Copper Sword can't be crafted, but a Rare Copper Sword can

#### Scenario: Short of components
- **GIVEN** the run's deepest floor is 7 and the hero has 13 Hide
- **THEN** the Copper Boots' Craft button is greyed out and crafting changes nothing

### Requirement: Craft section on the Gear screen
The Gear screen SHALL show the hero's component counts and a Craft section with a Common / Rare / Epic switch and the recipe of each kind for the run's newest tier, with the item's name in its rarity colour, its stats, its cost, and a Craft button that is greyed out when the hero is short or owns the item.

#### Scenario: Looking at recipes
- **GIVEN** the run's deepest floor is 5 and Rare is selected
- **THEN** the Craft section lists the five Rare Copper items with stats and costs
