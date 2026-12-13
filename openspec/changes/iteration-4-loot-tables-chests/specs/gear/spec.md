## MODIFIED Requirements

### Requirement: Items have fixed stats
Every item SHALL be one of five kinds (Sword, Maul, Helm, Mail, Boots) in a material tier and a rarity (Common, Rare or Epic), and its stats SHALL follow from its kind, tier and rarity alone, never rolled. Attack and armor grow with the tier (currently 12% per floor, 4 floors per tier); dodge and crit grow a point per tier. A Rare item multiplies the Common one's attack and armor and adds points to the dodge or crit it already has; an Epic one more so (currently ×1.25 and +2 points for Rare, ×1.5 and +4 points for Epic). Tiers are named Wooden, Copper, Bronze, Iron, Steel, Silver, Mithril, Runed, Obsidian, Dragon, then Dragon +1, Dragon +2 …; a Rare or Epic item's name starts with its rarity ("Rare Iron Maul").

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
While the auto-equip setting is on (the default), a dropped item SHALL go straight into its slot when the slot is empty, or the item is a higher tier than the worn one, or the same tier and a higher rarity; the worn one moves to the bag. Otherwise the dropped item goes to the bag. While the setting is off, every dropped item goes to the bag.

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

## ADDED Requirements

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
