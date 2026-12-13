## MODIFIED Requirements

### Requirement: Better drops go straight on
While the auto-equip setting is on (the default), a dropped item SHALL go straight into its slot when the slot is empty or the item has better stats than the worn one; the worn one moves to the bag. A weapon is better when it deals more damage per step on average (its Attack added to the hero's base Attack, over its swing interval, with its crit chance); an armor piece is better when it has more armor, or the same armor and more dodge plus crit. Otherwise the dropped item goes to the bag. While the setting is off, every dropped item goes to the bag.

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
- **THEN** the hero wears the Wooden Maul, which deals more damage per step on average, and the Wooden Sword is in the bag

#### Scenario: Lower tier, better stats
- **GIVEN** the hero wears Bronze Boots
- **WHEN** Epic Copper Boots drop with more dodge than the Bronze Boots and the same armor
- **THEN** the hero wears the Epic Copper Boots and the Bronze Boots are in the bag

#### Scenario: Auto-equip turned off
- **GIVEN** the player turned auto-equip off in Settings and the hero wears a Wooden Sword
- **WHEN** a Copper Maul drops, or Wooden Boots drop with the feet slot empty
- **THEN** the hero still wears only the Wooden Sword and the dropped item is in the bag

## ADDED Requirements

### Requirement: Rarity always adds armor
A Rare armor piece (head, body or feet) SHALL have more armor than the Common one of the same kind and tier, and an Epic one more than the Rare, even at the lowest tiers (currently +1 and +2 armor on top of the ×1.25 and ×1.5).

#### Scenario: Wooden Mail
- **WHEN** comparing Common, Rare and Epic Wooden Mail
- **THEN** they have 1, 2 and 3 armor
