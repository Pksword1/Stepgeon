## ADDED Requirements

### Requirement: Four gear slots
The hero SHALL have four gear slots: weapon, head, body and feet, each empty or holding one item. Items the hero has found but is not wearing SHALL be kept in a bag. Gear and the bag are kept through blackouts and cleared by prestige.

#### Scenario: A new game
- **WHEN** a new game starts
- **THEN** all four slots are empty, the bag is empty, and the hero swings every step with bare hands

### Requirement: Items have fixed stats
Every item SHALL come from a fixed list: the chest at the end of floor f always holds the same item, never rolled. Chests fill the slots in turn (floor 1 weapon, 2 feet, 3 head, 4 body, 5 weapon …). An item's name is its material tier and its kind; armor and weapon damage grow with the chest's floor (currently 15% per floor), dodge and crit grow by a point per tier. Weapons alternate between a Sword (swings every step, 5% crit) and a Maul (about 6 times the damage, swings every 3rd step, 15% crit).

#### Scenario: The first four chests
- **WHEN** the hero opens the chests at the end of floors 1 to 4
- **THEN** they hold a Wooden Sword (+1 Attack, every step, 5% crit), Wooden Boots (1 armor, 5% dodge), a Wooden Helm (1 armor, 3% crit) and Wooden Mail (1 armor)

#### Scenario: Same chest, same item
- **WHEN** two different games open the chest at the end of floor 13
- **THEN** both get an Iron Maul with the same stats

### Requirement: Chests open once per run
The first time in a run that the hero walks past the end of a floor, its chest SHALL open and its item SHALL go straight into its slot; any item already in that slot moves to the bag. Re-walking a floor after a blackout opens no chest. After a prestige every chest opens again.

#### Scenario: First time past floor 2
- **GIVEN** the hero wears nothing on their feet and has never cleared floor 2 this run
- **WHEN** the hero walks off the end of floor 2
- **THEN** the hero wears Wooden Boots and the walk's report lists them

#### Scenario: Replacing an item
- **GIVEN** the hero wears a Wooden Sword
- **WHEN** the chest at the end of floor 5 opens
- **THEN** the hero wears the Copper Maul and the Wooden Sword is in the bag

#### Scenario: After a blackout
- **GIVEN** the hero blacked out after reaching floor 6
- **WHEN** the hero clears floors 1 to 5 again
- **THEN** no chest opens and the gear is unchanged

### Requirement: Swapping gear
On the Gear screen the player SHALL be able to wear any item in the bag; the item it replaces goes to the bag. Swapping costs nothing and changes no other state.

#### Scenario: Swapping back
- **GIVEN** the hero wears a Copper Maul and has a Wooden Sword in the bag
- **WHEN** the player taps the Wooden Sword
- **THEN** the hero wears the Wooden Sword, swings every step, and the Copper Maul is in the bag

### Requirement: Armor, dodge and crit come from gear
Armor, dodge chance and crit chance SHALL come only from worn items (added up over the four slots). Dodge is capped at 40% and crit at 50%. A worn weapon adds its damage to base Attack before the Attack upgrades and Might multiply it, and sets the hero's swing interval.

#### Scenario: Adding up
- **GIVEN** the hero wears Wooden Boots, a Wooden Helm and Wooden Mail
- **THEN** the hero has 3 armor, 5% dodge and 3% crit

#### Scenario: Weapon damage is multiplied by upgrades
- **GIVEN** base Attack 5, Attack upgrades worth ×1.32 and a Copper Maul (+10)
- **THEN** each swing deals 20 (15 × 1.32, rounded)
