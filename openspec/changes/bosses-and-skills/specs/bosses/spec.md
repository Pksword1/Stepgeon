# Spec Delta

## Purpose

Gives each biome a climax: a boss that guards the way out, remembers the damage it has taken, and pays a reward worth walking for.

## ADDED Requirements

### Requirement: A boss guards every 10th floor
On the last floor of each biome, the last enemy spot SHALL hold that biome's boss until it is beaten in the current run. The bosses are enemy types with their own multipliers on the floor's base enemy, and follow every normal combat rule. Biomes that repeat have the same boss at that floor's strength. Current bosses (`balance.ts` is the source of truth):

| Biome | Boss | HP | Hit | Gold | Swings | Dodge | Crit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Cellar | Rat King | ×13.5 | ×0.3 | ×10 | every tick | 5% | 0 |
| Fungal Caves | Sporemother | ×18 | ×0.8 | ×10 | every 2nd | 0 | 0 |
| Sunken Crypt | Bone Warden | ×13.5 | ×1.2 | ×10 | every 3rd | 15% | 0 |
| Magma Deep | Cinder Titan | ×21 | ×3 | ×10 | every 6th | 0 | 0 |
| The Abyss | Hollow King | ×16.5 | ×1.4 | ×10 | every 3rd | 0 | 20% |

#### Scenario: Meeting the Rat King
- **GIVEN** the Rat King has not been beaten this run
- **WHEN** the hero reaches the last enemy spot on floor 10
- **THEN** the Rat King blocks the way, and the stairs to floor 11 can only be reached by beating it

#### Scenario: A repeated biome
- **WHEN** the hero reaches the last enemy spot on floor 60 for the first time in a run
- **THEN** the Rat King stands there with 13.5 times floor 60's base HP

### Requirement: A boss keeps its wounds
When the hero blacks out in a boss fight, the boss SHALL keep the HP it had left, and the next fight with it in the same run SHALL start from there. Swing timing starts again with the new fight.

#### Scenario: Coming back to a wounded boss
- **GIVEN** the Sporemother had 1,000 HP and the hero blacked out after dealing 380 damage
- **WHEN** the hero reaches her again in the same run
- **THEN** she has 620 HP

### Requirement: A beaten boss stays beaten for the run
Once a boss is beaten, its spot SHALL hold the floor's normal enemy for the rest of the run. If the boss and the hero both reach 0 HP on the same step, the boss is beaten and its reward is paid before the blackout.

#### Scenario: Walking back through floor 10
- **GIVEN** the Rat King was beaten this run and the hero then blacked out
- **WHEN** the hero reaches floor 10's last spot again
- **THEN** a Rat stands there

#### Scenario: Mutual knockout with a boss
- **WHEN** the Rat King and the hero both reach 0 HP on the same step
- **THEN** the hero gets the gold and the item, blacks out to floor 1, and the Rat King does not return this run

### Requirement: Boss reward
Beating a boss SHALL pay its gold and give one item of the floor's tier that is Rare or Epic (currently 80% Rare, 20% Epic), with its kind picked evenly. The item follows the usual rules for drops (worn, bagged or sold).

#### Scenario: First Rat King
- **WHEN** the hero beats the Rat King on floor 10
- **THEN** the hero gains 10 times floor 10's base enemy gold (with Greed and logbook bonuses) and one Rare or Epic item of floor 10's tier

#### Scenario: The boss returns after a prestige
- **GIVEN** the Rat King was beaten in the last run
- **WHEN** the hero beats it again after a prestige
- **THEN** the gold and an item are paid again
