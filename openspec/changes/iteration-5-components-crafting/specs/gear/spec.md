## MODIFIED Requirements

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

## ADDED Requirements

### Requirement: Rarity always shows
A Rare or Epic item SHALL differ from the Common one of the same kind and tier in a stat the player can see, even at the lowest tiers. A kind with no dodge or crit of its own (Mail) gets the rarity's points as dodge (currently +2% for Rare and +4% for Epic).

#### Scenario: Wooden Mail
- **WHEN** comparing Common, Rare and Epic Wooden Mail
- **THEN** all three have 1 armor, and the Rare has 2% dodge and the Epic 4%
