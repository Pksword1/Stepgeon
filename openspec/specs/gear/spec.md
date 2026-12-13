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
Every item SHALL be one of five kinds (Sword, Maul, Helm, Mail, Boots) in a material tier and a rarity (Common, Rare or Epic), and its stats SHALL follow from its kind, tier and rarity alone, never rolled. Attack and armor grow with the tier (currently 12% per floor, 4 floors per tier); dodge and crit grow a point per tier. A Rare item multiplies the Common one's attack and armor and adds points to the dodge or crit it already has (as dodge for Mail, which has neither); an Epic one more so (currently ×1.25 and +2 points for Rare, ×1.5 and +4 points for Epic). Tiers are named Wooden, Copper, Bronze, Iron, Steel, Silver, Mithril, Runed, Obsidian, Dragon, then Dragon +1, Dragon +2 …; a Rare or Epic item's name starts with its rarity ("Rare Iron Maul").

#### Scenario: The Wooden tier
- **WHEN** the player looks at the Common Wooden items
- **THEN** they are a Wooden Sword (+1 Attack, every step, 5% crit), Wooden Maul (+12 Attack, every 3rd step, 15% crit), Wooden Helm (3% crit), Wooden Mail (1 armor) and Wooden Boots (5% dodge)

#### Scenario: Same item, same stats
- **WHEN** two different games find a Rare Iron Maul
- **THEN** both have the same Attack, swing every 3rd step and crit the same

#### Scenario: Rarer is better
- **WHEN** comparing a Common, Rare and Epic Iron Mail
- **THEN** the Rare has more armor than the Common and the Epic more than the Rare

#### Scenario: Past the last material
- **WHEN** an item of tier 11 drops
- **THEN** its name includes "Dragon +1"

### Requirement: Beaten enemies sometimes drop an item
Each beaten enemy SHALL drop an item with its type's drop chance, drawn from the game's saved random numbers. The item's kind is picked with the type's kind weights, its rarity with the type's rarity odds, and its tier is the floor's tier (floors 1-4 the first tier, 5-8 the second …). Owned items are not left out: a drop the hero already owns (same kind, tier and rarity) is sold for gold at once.

#### Scenario: A lucky kill
- **GIVEN** the drop roll succeeds when a Rat on floor 2 falls
- **THEN** the hero gets a Wooden item that Rats drop (never a Maul) and the walk's report lists it

#### Scenario: Ogres drop more
- **WHEN** many Ogres and many Rats are beaten on the same floors
- **THEN** a larger share of the Ogres drop an item, and a larger share of their drops are Rare or Epic

#### Scenario: No duplicates
- **GIVEN** the hero owns all five Common Wooden items
- **WHEN** enemies on floors 1 to 4 drop Common items
- **THEN** the hero still owns one of each, and every such drop was sold for gold

#### Scenario: Deeper floors drop better tiers
- **WHEN** an enemy on floor 13 drops an item
- **THEN** it is an Iron item

### Requirement: Better drops go straight on
While the auto-equip setting is on (the default), a dropped item SHALL go straight into its slot when the slot is empty or it beats the worn one; the worn one moves to the bag. A weapon beats the worn one when it is a higher tier, or the same tier and a higher rarity. An armor piece beats the worn one when it has more armor, or the same armor and more dodge plus crit. Otherwise the dropped item goes to the bag. While the setting is off, every dropped item goes to the bag.

#### Scenario: Upgrading a slot
- **GIVEN** the hero wears a Wooden Sword
- **WHEN** a Copper Maul drops
- **THEN** the hero wears the Copper Maul and the Wooden Sword is in the bag

#### Scenario: Same tier, rarer
- **GIVEN** the hero wears Iron Mail
- **WHEN** Rare Iron Mail drops
- **THEN** the hero wears the Rare Iron Mail and the Iron Mail is in the bag

#### Scenario: Same tier, other weapon
- **GIVEN** the hero wears a Wooden Sword
- **WHEN** a Wooden Maul drops
- **THEN** the hero still wears the Wooden Sword and the Wooden Maul is in the bag

#### Scenario: Lower tier, better stats
- **GIVEN** the hero wears Bronze Boots
- **WHEN** Epic Copper Boots drop with more dodge than the Bronze Boots and the same armor
- **THEN** the hero wears the Epic Copper Boots and the Bronze Boots are in the bag

#### Scenario: Auto-equip turned off
- **GIVEN** the player turned auto-equip off in Settings and the hero wears a Wooden Sword
- **WHEN** a Copper Maul drops, or Wooden Boots drop with the feet slot empty
- **THEN** the hero still wears only the Wooden Sword and the dropped item is in the bag

### Requirement: Settings screen
A Settings screen, opened from the left side of the main screen's header (clear of the dev build's Tools bubble), SHALL hold the auto-equip switch (on by default). Settings SHALL be saved and kept through blackouts and prestige.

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

### Requirement: Duplicates and overflow sell for gold
An item SHALL have a gold value that grows with its tier and rarity. A dropped item the hero already owns is sold for its value instead of being kept. The bag holds at most 30 items: when a new item would go past that, the weakest item among the bag and the new one (lowest tier, then lowest rarity, then oldest) is sold for its value. Sale gold counts as gold earned on the walk's report.

#### Scenario: A duplicate drops
- **GIVEN** the hero owns Wooden Boots
- **WHEN** Wooden Boots drop again
- **THEN** the hero still has one pair, gains the boots' value in gold, and the report counts one sale

#### Scenario: A full bag
- **GIVEN** the bag holds 30 items and its weakest is a Wooden Helm
- **WHEN** a Copper Sword drops and doesn't go on
- **THEN** the Wooden Helm is sold, the Copper Sword is in the bag, and the bag still holds 30 items

#### Scenario: The new drop is the weakest
- **GIVEN** a full bag with no Wooden items
- **WHEN** a Wooden Helm drops and doesn't go on
- **THEN** the Wooden Helm is sold and the bag is unchanged

### Requirement: Rarity shows on screen
The Gear screen and the "While you walked…" card SHALL show each item's rarity as a word in its name and a colour (Common plain, Rare blue, Epic purple).

#### Scenario: Gear screen
- **GIVEN** the hero wears an Epic Copper Maul
- **THEN** the weapon slot reads "Epic Copper Maul" in the Epic colour

### Requirement: Rarity always shows
A Rare or Epic item SHALL differ from the Common one of the same kind and tier in a stat the player can see, even at the lowest tiers. A kind with no dodge or crit of its own (Mail) gets the rarity's points as dodge (currently +2% for Rare and +4% for Epic).

#### Scenario: Wooden Mail
- **WHEN** comparing Common, Rare and Epic Wooden Mail
- **THEN** all three have 1 armor, and the Rare has 2% dodge and the Epic 4%
