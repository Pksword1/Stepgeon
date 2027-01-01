# Spec Delta

## MODIFIED Requirements

### Requirement: Each biome has its own enemies and line-ups
Each biome SHALL have three enemy types, one for each spot role (quick, middle, heavy), and three line-ups in the same pattern: quick, middle, quick; middle, quick, middle; quick, middle, heavy. The line-ups cycle from the biome's first floor: the 1st, 4th, 7th and 10th floors of a biome use the first, the 2nd, 5th and 8th the second, the 3rd, 6th and 9th the third. On a biome's 10th floor, the last spot holds the biome's boss instead until it is beaten in the run (see the bosses spec). The Cellar has the Rat, Goblin and Ogre. Current types (multipliers on the floor's base enemy; `balance.ts` is the source of truth):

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
- **WHEN** the hero meets any enemy on floors 1-10 other than the Rat King
- **THEN** it is the same type, with the same numbers, as before biomes

#### Scenario: Line-ups restart with the biome
- **WHEN** the hero meets the enemies on floor 10 and on floor 11
- **THEN** both floors use the first line-up of their biome (quick, middle, quick), with the Rat King in floor 10's last spot until it is beaten
