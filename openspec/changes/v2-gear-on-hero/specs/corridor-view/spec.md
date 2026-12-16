## ADDED Requirements

### Requirement: The hero wears their gear
The hero SHALL be drawn as a full figure from behind in what is equipped, slot by slot: a fist, Sword or Maul in the right hand; a hood or Helm; a cloth tunic or Mail (ringed sleeves and pauldrons); cloth wraps or Boots. The weapon's swing SHALL match its kind: a punch bare-handed, a quick swing with a Sword, a heavy overhead swing with a Maul.

#### Scenario: A fresh run with no Head Start
- **GIVEN** the hero wears nothing
- **WHEN** the corridor is shown
- **THEN** the hero has a hood, a cloth tunic, cloth wraps and no weapon, and punches in a fight

### Requirement: Materials, rarity and sets show on the gear
Each piece SHALL take its material's colours (one look per material tier, Wooden to Dragon; tiers past the last keep the last look). Rare pieces SHALL show a blue trim, Epic pieces a violet trim and a soft glow (and a plume on a Helm). A worn set (2 or 3 armor pieces of one material) SHALL show an emblem on the cape in its theme's colour, dim with 2 pieces and bright with 3.

#### Scenario: The Head Start kit
- **GIVEN** the hero wears a Wooden Sword, Wooden Helm, Wooden Mail and Wooden Boots
- **WHEN** the corridor is shown
- **THEN** the sword, helm, pauldrons, sleeves and boots are drawn in wood colours, and the cape shows a bright gold Keen emblem

#### Scenario: Rarity and mixed materials
- **GIVEN** the hero wears a Rare Copper Maul, an Iron Helm, Bronze Mail and Copper Boots
- **WHEN** the corridor is shown
- **THEN** each piece is drawn in its own material's colours, the Maul has a blue trim and gem, and the cape has no emblem

#### Scenario: Past the last material
- **GIVEN** the hero wears a "Dragon +2" Sword
- **WHEN** the corridor is shown
- **THEN** it is drawn with the Dragon look

### Requirement: Walking steps alternate feet
Each shown walking step SHALL lift one foot, left and right in turn.

#### Scenario: Two steps
- **WHEN** two walking steps play
- **THEN** the hero lifts one foot on the first and the other on the second

### Requirement: Gear changes play when they happened
Live play and replays SHALL start with the gear worn when the steps began. When an item found during those steps (an enemy drop or a chest) is put on, the hero SHALL change into it at that point, with a short shine and the line "Put on <item name>". If a replay skips that part with a fade, the hero SHALL come out of the fade in the gear worn at that point.

#### Scenario: A better sword drops during a replay
- **GIVEN** the hero wore a Wooden Sword when a walk began and a Goblin dropped a Copper Sword that went on
- **WHEN** the replay plays
- **THEN** the hero fights with the Wooden Sword up to that Goblin's defeat, then shines, shows "Put on Copper Sword" and walks on with the Copper Sword

#### Scenario: Auto-equip off
- **GIVEN** auto-equip is off and a better item drops
- **WHEN** the replay plays
- **THEN** the hero's gear does not change

### Requirement: At rest the hero wears the saved gear
When nothing is playing the hero SHALL wear the saved gear, so gear changed outside the delve (the Gear screen, crafting, a Head Start) shows at once.

#### Scenario: Swapping on the Gear screen
- **WHEN** the player puts on a Maul on the Gear screen and returns to the main screen
- **THEN** the corridor shows the hero holding the Maul
