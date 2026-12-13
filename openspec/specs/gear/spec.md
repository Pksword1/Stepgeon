# gear Specification

## Purpose

Gear the hero wears: four slots, items with fixed stats that beaten enemies drop by chance, swapping on the Gear screen, the auto-equip setting, and the armor, dodge and crit that only gear gives.

## Requirements

### Requirement: Four gear slots
The hero SHALL have four gear slots: weapon, head, body and feet, each empty or holding one item. Items the hero has found but is not wearing SHALL be kept in a bag. Gear and the bag are kept through blackouts and cleared by prestige.

#### Scenario: A new game
- **WHEN** a new game starts
- **THEN** all four slots are empty, the bag is empty, and the hero swings every step with bare hands

### Requirement: Items have fixed stats
Every item SHALL be one of five kinds (Sword, Maul, Helm, Mail, Boots) in a material tier, and its stats SHALL follow from its kind and tier alone, never rolled. Attack and armor grow with the tier (currently 12% per floor, 4 floors per tier); dodge and crit grow a point per tier. Tiers are named Wooden, Copper, Bronze, Iron, Steel, Silver, Mithril, Runed, Obsidian, Dragon, then Dragon +1, Dragon +2 …

#### Scenario: The Wooden tier
- **WHEN** the player looks at the Wooden items
- **THEN** they are a Wooden Sword (+1 Attack, every step, 5% crit), Wooden Maul (+12 Attack, every 3rd step, 15% crit), Wooden Helm (3% crit), Wooden Mail (1 armor) and Wooden Boots (5% dodge)

#### Scenario: Same item, same stats
- **WHEN** two different games find an Iron Maul
- **THEN** both have +47 Attack, swing every 3rd step and crit 15%

#### Scenario: Past the last material
- **WHEN** an item of tier 11 drops
- **THEN** its name starts with "Dragon +1"

### Requirement: Beaten enemies sometimes drop an item
Each beaten enemy SHALL drop an item with a fixed chance (currently 30%), drawn from the game's saved random numbers. The item is picked evenly from its floor's pool, which holds one item of each kind in the floor's tier (floors 1-4 the first tier, 5-8 the second …), leaving out items the hero already has worn or in the bag. When the hero owns the whole pool, nothing drops there.

#### Scenario: A lucky kill
- **GIVEN** the hero owns no gear and the drop roll succeeds when a Rat on floor 2 falls
- **THEN** the hero gets one of the five Wooden items and the walk's report lists it

#### Scenario: No duplicates
- **GIVEN** the hero owns all five Wooden items
- **WHEN** enemies on floors 1 to 4 are beaten
- **THEN** nothing drops

#### Scenario: Deeper floors drop better tiers
- **WHEN** an enemy on floor 13 drops an item
- **THEN** it is an Iron item

### Requirement: Better drops go straight on
While the auto-equip setting is on (the default), a dropped item SHALL go straight into its slot when the slot is empty or the item is a higher tier than the worn one; the worn one moves to the bag. Otherwise the dropped item goes to the bag. While the setting is off, every dropped item goes to the bag.

#### Scenario: Upgrading a slot
- **GIVEN** the hero wears a Wooden Sword
- **WHEN** a Copper Maul drops
- **THEN** the hero wears the Copper Maul and the Wooden Sword is in the bag

#### Scenario: Same tier, other weapon
- **GIVEN** the hero wears a Wooden Sword
- **WHEN** a Wooden Maul drops
- **THEN** the hero still wears the Wooden Sword and the Wooden Maul is in the bag

#### Scenario: Auto-equip turned off
- **GIVEN** the player turned auto-equip off in Settings and the hero wears a Wooden Sword
- **WHEN** a Copper Maul drops, or Wooden Boots drop with the feet slot empty
- **THEN** the hero still wears only the Wooden Sword and the dropped item is in the bag

### Requirement: Settings screen
A Settings screen, opened from the main screen's header, SHALL hold the auto-equip switch (on by default). Settings SHALL be saved and kept through blackouts and prestige.

#### Scenario: Prestige keeps settings
- **GIVEN** auto-equip is off
- **WHEN** the hero blacks out or the player prestiges
- **THEN** auto-equip is still off

### Requirement: Swapping gear
On the Gear screen the player SHALL be able to wear any item in the bag; the item it replaces goes to the bag. Swapping costs nothing and changes no other state.

#### Scenario: Swapping back
- **GIVEN** the hero wears a Copper Maul and has a Wooden Sword in the bag
- **WHEN** the player taps the Wooden Sword
- **THEN** the hero wears the Wooden Sword, swings every step, and the Copper Maul is in the bag

### Requirement: Armor, dodge and crit come from gear
Armor, dodge chance and crit chance SHALL come only from worn items (added up over the four slots). Dodge is capped at 40% and crit at 50%. A worn weapon adds its damage to base Attack before the Attack upgrades and Might multiply it, and sets the hero's swing interval.

#### Scenario: Adding up
- **GIVEN** the hero wears Iron Boots, an Iron Helm and Iron Mail
- **THEN** the hero has 4 armor, 8% dodge and 6% crit

#### Scenario: Weapon damage is multiplied by upgrades
- **GIVEN** base Attack 5, Attack upgrades worth ×1.32 and a weapon with +10 Attack
- **THEN** each swing deals 20 (15 × 1.32, rounded)
