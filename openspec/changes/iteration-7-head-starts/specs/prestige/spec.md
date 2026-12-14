## MODIFIED Requirements

### Requirement: What a prestige resets
A prestige SHALL reset gold to 0, gold upgrades to level 0, the bag to empty, the hero to the start of floor 1 with full HP, and the cycle's deepest floor to 1. Worn gear and crafting components SHALL reset to the Head Start kit (nothing at Head Start level 0). It SHALL keep prestige points, permanent upgrades, the prestige count and lifetime records. The app asks the player to tap twice to confirm.

#### Scenario: Prestiging
- **GIVEN** the hero has 500 gold, Attack level 6, a Copper Maul and Wooden Boots worn, a Wooden Sword in the bag, 14 Scrap, deepest floor 12, 2 unspent points and Head Start at level 0
- **WHEN** the player prestiges
- **THEN** gold is 0, Attack is level 0, every slot and the bag are empty, the hero has no components, the hero is on floor 1, unspent points are 2 plus the points paid, and the prestige count goes up by 1

#### Scenario: Prestiging with a Head Start
- **GIVEN** Head Start is at level 2 and the hero wears an Epic Iron Maul and Iron Mail with 30 Scrap
- **WHEN** the player prestiges
- **THEN** the hero wears a Wooden Sword, Wooden Helm, Wooden Mail and Wooden Boots (all Common), carries no components, and the bag is empty

## ADDED Requirements

### Requirement: Head Start
The player SHALL be able to spend prestige points on a sixth permanent upgrade, Head Start, that decides what each run starts with. It has three levels, each adding to the ones before: level 1 a Wooden Sword, level 2 the Wooden Helm, Mail and Boots (a full Wooden set), level 3 a pouch of components (currently 12 Scrap, 14 Hide and 4 Tusk). Kit items are Common. Levels cost 2, 4 and 8 points (currently); after level 3 it is maxed and cannot be bought. Head Start survives prestige.

#### Scenario: Buying level 1
- **GIVEN** the player has 3 points, Head Start is at level 0, and the hero is bare-handed on floor 1
- **WHEN** the player buys Head Start
- **THEN** points drop to 1 and the hero wears a Wooden Sword

#### Scenario: Paid out at once, through the usual rules
- **GIVEN** Head Start is at level 1, the hero wears Copper Mail and auto-equip is on
- **WHEN** the player buys level 2
- **THEN** the Wooden Helm and Boots go on, the Wooden Mail goes to the bag, and the Copper Mail stays on

#### Scenario: Components on the spot
- **GIVEN** Head Start is at level 2 and the hero carries 3 Scrap
- **WHEN** the player buys level 3
- **THEN** the hero carries 15 Scrap, 14 Hide and 4 Tusk

#### Scenario: Maxed
- **GIVEN** Head Start is at level 3 and the player has 50 points
- **WHEN** the player looks at the shop
- **THEN** Head Start shows as maxed and cannot be bought

#### Scenario: Blackout keeps what you have
- **GIVEN** Head Start is at level 2 and the hero has swapped the Wooden Sword for a Copper Maul
- **WHEN** the hero blacks out
- **THEN** the hero keeps the Copper Maul (blackout keeps gear; the kit is only handed out by prestige and by buying a level)
