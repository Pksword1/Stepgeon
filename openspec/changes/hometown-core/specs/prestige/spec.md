# prestige Specification Delta

## MODIFIED Requirements

### Requirement: What a prestige resets
A prestige SHALL reset gold to 0, gold upgrades to level 0, the bag to empty, the hero to the start of floor 1 with full HP, and the cycle's deepest floor to 1. Worn gear and crafting components SHALL reset to the Head Start kit (nothing at Head Start level 0). It SHALL keep prestige points, permanent upgrades, the prestige count, lifetime records, the logbook and the whole Hometown (Homestones, buildings, growing crops, herbs, potions and the steps left on drunk potions). The app asks the player to tap twice to confirm.

#### Scenario: Prestiging
- **GIVEN** the hero has 500 gold, Attack level 6, a Copper Maul and Wooden Boots worn, a Wooden Sword in the bag, 14 Scrap, deepest floor 12, 2 unspent points and Head Start at level 0
- **WHEN** the player prestiges
- **THEN** gold is 0, Attack is level 0, every slot and the bag are empty, the hero has no components, the hero is on floor 1, unspent points are 2 plus the points paid, and the prestige count goes up by 1

#### Scenario: Prestiging with a Head Start
- **GIVEN** Head Start is at level 2 and the hero wears an Epic Iron Maul and Iron Mail with 30 Scrap
- **WHEN** the player prestiges
- **THEN** the hero wears a Wooden Sword, Wooden Helm, Wooden Mail and Wooden Boots (all Common), carries no components, and the bag is empty

#### Scenario: Prestiging keeps the logbook
- **GIVEN** the logbook has 6 creature, 4 place and 40 item entries
- **WHEN** the player prestiges
- **THEN** the logbook and its bonuses are unchanged

#### Scenario: Prestiging keeps the Hometown
- **GIVEN** the player has 40 Homestones, a Farm with 2 plots, 5 Sunroot, 3 potions and a Sunroot potion with 1,200 steps left
- **WHEN** the player prestiges
- **THEN** all of them are unchanged
