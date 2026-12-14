# armor-sets Specification

## Purpose

Armor sets: the head, body and feet pieces of one material form a set, and wearing two or three of them gives a bonus that depends on the set's theme.

## Requirements

### Requirement: Armor of one material forms a set
The Helm, Mail and Boots of one material tier SHALL form that material's set ("Wooden set", "Iron set", "Dragon +1 set"), whatever each piece's rarity. Weapons belong to no set. The Gear screen SHALL name the set of every armor piece.

#### Scenario: Mixed rarities still count
- **GIVEN** the hero wears an Iron Helm, Rare Iron Mail and Epic Iron Boots
- **THEN** the hero wears 3 pieces of the Iron set

#### Scenario: Weapons don't count
- **GIVEN** the hero wears an Iron Maul, an Iron Helm and Copper Mail
- **THEN** the hero wears 1 piece of the Iron set

### Requirement: Set themes cycle down the tiers
Each material's set SHALL have one of three themes, in a fixed cycle starting at the first tier: Guard (more armor), Swift (more Speed), Keen (more dodge and crit). Currently Wooden is Keen, Copper Guard, Bronze Swift, Iron Keen and so on, continuing past the last material name (Dragon +1 is Guard).

#### Scenario: The cycle
- **WHEN** the player looks at the Wooden, Copper, Bronze and Iron sets
- **THEN** they are Keen, Guard, Swift and Keen

### Requirement: Two and three pieces give a bonus
Wearing two pieces of one set SHALL give that set's 2-piece bonus, and wearing all three its 3-piece bonus instead (they don't add up). Only the set with the most pieces worn counts. Starting numbers (`balance.ts` is the source of truth): Guard +25% / +50% of the armor from gear, rounded up; Swift +10% / +25% Speed; Keen +3 / +8 points of dodge and of crit. The dodge and crit caps still apply. Bonuses are kept through blackouts with the gear and go away when gear is lost on prestige.

#### Scenario: Two pieces of a Swift set
- **GIVEN** the hero wears Bronze Boots and Bronze Mail and moves 2.0 floor units a step without them
- **THEN** the hero moves 2.2 floor units a step

#### Scenario: The full Guard set
- **GIVEN** the hero wears a Copper Helm, Copper Mail and Copper Boots, which add up to 1 armor
- **THEN** the hero has 2 armor (1 + 0.5 rounded up)

#### Scenario: Taking a piece off
- **GIVEN** the hero wears the full Bronze set
- **WHEN** the player swaps Bronze Boots for Iron Boots
- **THEN** the hero has the Bronze 2-piece bonus, not the 3-piece one

#### Scenario: Caps still apply
- **GIVEN** the hero's gear gives 38% dodge before a Keen 3-piece bonus
- **THEN** the hero dodges 40% of the time

### Requirement: No set bonus changes HP
No set theme SHALL change max HP or current HP, so putting gear on and taking it off never heals the hero.

#### Scenario: Swapping gear mid-run
- **GIVEN** the hero has 40 of 120 HP
- **WHEN** the player completes and then breaks a set on the Gear screen
- **THEN** the hero still has 40 of 120 HP

### Requirement: Auto-equip judges pieces on their own
Auto-equip SHALL keep comparing each armor piece on its own stats; set bonuses do not change what goes on by itself. A better drop may break a set.

#### Scenario: A better piece breaks a set
- **GIVEN** the hero wears the full Copper set and auto-equip is on
- **WHEN** Iron Mail, with more armor than the Copper Mail, drops
- **THEN** the hero wears the Iron Mail and has the Copper 2-piece bonus

### Requirement: Sets show on the Gear screen
The Gear screen SHALL show the worn set's name, pieces worn out of three, its theme and its current and full bonus (for example "Iron set 2/3 · Keen: +3% dodge and crit (3/3: +8% dodge and crit)"), or nothing when no set has two pieces worn. A crafting recipe that would add a piece to the set with the most pieces worn SHALL say so ("Completes the Iron set (Keen)" or "Iron set 2/3").

#### Scenario: Two pieces worn
- **GIVEN** the hero wears an Iron Helm and Iron Boots
- **THEN** the Gear screen shows "Iron set 2/3" with Keen's 2-piece bonus and the 3-piece bonus to come, and the Iron Mail recipe says "Completes the Iron set (Keen)"
