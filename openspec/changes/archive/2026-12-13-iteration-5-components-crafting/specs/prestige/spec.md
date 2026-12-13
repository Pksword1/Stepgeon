## MODIFIED Requirements

### Requirement: What a prestige resets
A prestige SHALL reset gold to 0, gold upgrades to level 0, worn gear, the bag and crafting components to empty, the hero to the start of floor 1 with full HP, and the cycle's deepest floor to 1. It SHALL keep prestige points, permanent upgrades, the prestige count and lifetime records. The app asks the player to tap twice to confirm.

#### Scenario: Prestiging
- **GIVEN** the hero has 500 gold, Attack level 6, a Copper Maul and Wooden Boots worn, a Wooden Sword in the bag, 14 Scrap, deepest floor 12 and 2 unspent points
- **WHEN** the player prestiges
- **THEN** gold is 0, Attack is level 0, every slot and the bag are empty, the hero has no components, the hero is on floor 1, unspent points are 2 plus the points paid, and the prestige count goes up by 1
