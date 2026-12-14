# biomes Specification

## Purpose

Groups floors into biomes, each with its own enemies, loot leanings and corridor colours, so going deeper shows the player somewhere new.

## Requirements

### Requirement: Floors are grouped into biomes
Floors SHALL come in biomes of a fixed number of floors (currently 10). There are five biomes, in this order: Cellar (floors 1-10), Fungal Caves (11-20), Sunken Crypt (21-30), Magma Deep (31-40) and The Abyss (41-50). Past the last biome they start again from the first, with a numeral after the name: floors 51-60 are "Cellar II", 101-110 "Cellar III". Enemy strength keeps growing per floor; a repeated biome has deeper enemies, not the same ones.

#### Scenario: First floor of a biome
- **WHEN** the hero reaches floor 11
- **THEN** the hero is in the Fungal Caves

#### Scenario: Last floor of a biome
- **WHEN** the hero is on floor 30
- **THEN** the hero is in the Sunken Crypt

#### Scenario: Biomes repeat
- **WHEN** the hero reaches floor 53
- **THEN** the hero is in "Cellar II", and its enemies have floor 53's base HP, hit and gold

### Requirement: Each biome has its own enemies and line-ups
Each biome SHALL have three enemy types, one for each spot role (quick, middle, heavy), and three line-ups in the same pattern: quick, middle, quick; middle, quick, middle; quick, middle, heavy. The line-ups cycle from the biome's first floor: the 1st, 4th, 7th and 10th floors of a biome use the first, the 2nd, 5th and 8th the second, the 3rd, 6th and 9th the third. The Cellar is today's Rat, Goblin and Ogre with unchanged numbers, so floors 1-10 play exactly as before. Current types (multipliers on the floor's base enemy; `balance.ts` is the source of truth):

| Biome | Type | Role | HP | Hit | Gold | Swings | Dodge | Crit |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Cellar | Rat | quick | ×0.6 | ×0.5 | ×0.6 | every tick | 10% | 0 |
| Cellar | Goblin | middle | ×1 | ×2 | ×1 | every 2nd | 0 | 10% |
| Cellar | Ogre | heavy | ×2.2 | ×5 | ×2.5 | every 4th | 0 | 0 |
| Fungal Caves | Spore Bat | quick | ×0.45 | ×0.6 | ×0.6 | every tick | 20% | 0 |
| Fungal Caves | Myconid | middle | ×1.4 | ×1.4 | ×1 | every 2nd | 0 | 0 |
| Fungal Caves | Cave Troll | heavy | ×2.4 | ×5.5 | ×2.5 | every 5th | 0 | 0 |
| Sunken Crypt | Skeleton | quick | ×0.6 | ×0.5 | ×0.6 | every tick | 0 | 10% |
| Sunken Crypt | Ghoul | middle | ×0.9 | ×2 | ×1 | every 2nd | 10% | 0 |
| Sunken Crypt | Wraith | heavy | ×1.7 | ×4 | ×2.5 | every 3rd | 20% | 0 |
| Magma Deep | Fire Imp | quick | ×0.5 | ×0.6 | ×0.6 | every tick | 10% | 10% |
| Magma Deep | Salamander | middle | ×1 | ×2.2 | ×1 | every 2nd | 0 | 15% |
| Magma Deep | Magma Golem | heavy | ×3 | ×7.5 | ×2.5 | every 6th | 0 | 0 |
| The Abyss | Shade | quick | ×0.5 | ×0.5 | ×0.6 | every tick | 25% | 0 |
| The Abyss | Horror | middle | ×1.2 | ×3 | ×1 | every 3rd | 0 | 10% |
| The Abyss | Devourer | heavy | ×2.4 | ×5 | ×2.5 | every 4th | 0 | 10% |

#### Scenario: First floor of the Caves
- **WHEN** the hero meets the first enemy on floor 11
- **THEN** it is a Spore Bat with 0.45 times floor 11's base HP, dodging 20% of the hero's swings

#### Scenario: Heavy enemy in the Crypt
- **WHEN** the hero meets the last enemy on floor 23
- **THEN** it is a Wraith that swings every 3rd tick

#### Scenario: The Cellar is unchanged
- **WHEN** the hero meets any enemy on floors 1-10
- **THEN** it is the same type, with the same numbers, as before biomes

#### Scenario: Line-ups restart with the biome
- **WHEN** the hero meets the enemies on floor 10 and on floor 11
- **THEN** both floors use the first line-up of their biome (quick, middle, quick)

### Requirement: Each biome has its own loot
Every enemy type SHALL have its own loot table (drop chance, kind weights, rarity odds and component), so biomes favour different gear. Drop chance and component follow the spot role: quick enemies drop items 20% of the time and Hide, middle ones 30% and Scrap, heavy ones 75% and Tusk (2 per tier), as the Rat, Goblin and Ogre do. Kind weights lean by biome: the Fungal Caves towards Helms and Boots, the Sunken Crypt towards Mail and Helms, the Magma Deep towards Swords and Mauls; the Abyss drops every kind and has slightly better rarity odds. An item's tier still comes from the floor (4 floors a tier), not the biome.

#### Scenario: Crypt armor
- **WHEN** many Ghouls are beaten
- **THEN** Mail is the most common item they drop

#### Scenario: Components keep the recipes working
- **WHEN** a Spore Bat, a Myconid and a Cave Troll are beaten and each component roll succeeds on floor 13
- **THEN** the hero gathers Hide, Scrap and Tusk in the amounts a Rat, Goblin and Ogre would give there

### Requirement: Each biome has its own colours
Each biome SHALL have a colour palette for the corridor: walls, floor, ceiling, seams and torch light. The Cellar keeps today's purple stone. A repeated biome uses its first palette.

#### Scenario: Entering the Caves
- **WHEN** the hero takes the stairs from floor 10 to floor 11
- **THEN** the corridor changes from purple stone to the Fungal Caves' teal walls with cyan torch light
