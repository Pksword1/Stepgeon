# Spec Delta

## Purpose

Gives the hero abilities that the player picks when the app is open and that act by themselves while the player walks.

## ADDED Requirements

### Requirement: Skills are learned for life
The hero SHALL learn each skill once, at its milestone, and keep it through blackouts and prestige. Floors count by the lifetime deepest floor, and bosses by the first time ever beaten. Skills never heal. Current skills (`balance.ts` is the source of truth):

| Milestone | Skill | Charge | Effect |
| --- | --- | --- | --- |
| Floor 4 | Power Strike | 25 steps | the next hit that lands deals 2.5 times its damage |
| Floor 8 | Brace | 20 steps | the next hit that would cost HP costs 60% less |
| First Rat King | Sunder | 40 steps | from the next hit that lands, the hero deals 30% more damage for the rest of the fight |
| Floor 17 | Plunder | 60 steps | the next enemy beaten pays double gold |
| First Sporemother | Stagger | 30 steps | the enemy's next swing is lost |

#### Scenario: Learning Power Strike
- **GIVEN** the hero has never been below floor 3
- **WHEN** the hero reaches floor 4 during a walk
- **THEN** Power Strike is learned at that step

#### Scenario: Kept through prestige
- **GIVEN** the hero knows Power Strike and Brace
- **WHEN** the player prestiges
- **THEN** both are still known and equipped

### Requirement: One slot, then two
The hero SHALL have one skill slot from the first skill on, and a second one from the first time the Rat King is beaten. A newly learned skill goes into an empty slot by itself. The player can swap skills on the Gear screen at any time; a skill put in a slot starts with no charge, and the same skill cannot fill both slots.

#### Scenario: The second slot
- **GIVEN** Power Strike is equipped and Brace is known
- **WHEN** the hero beats the Rat King for the first time
- **THEN** the second slot opens and Sunder goes into it

#### Scenario: A full slot is left alone
- **GIVEN** there is one slot and Power Strike is in it
- **WHEN** the hero learns Brace
- **THEN** Power Strike stays equipped

#### Scenario: Swapping
- **GIVEN** Power Strike is fully charged
- **WHEN** the player swaps it for Brace
- **THEN** Brace is equipped with 0 charge

### Requirement: Every step charges skills
Each credited step, whether walked, fought or spent opening a chest, SHALL add 1 charge to every equipped skill, up to its full charge. A blackout keeps charge and a prestige clears it.

#### Scenario: Charging while walking
- **GIVEN** Power Strike has 10 of 25 charge
- **WHEN** the hero walks 40 steps without a fight
- **THEN** Power Strike is fully charged and holds 25

### Requirement: Charged skills fire by themselves
A fully charged skill SHALL fire at its next use and then start charging from 0. A dodged hero swing, a hit fully blocked by armor and an enemy swing that was already lost do not use up a skill. On a step where both could act, Stagger comes before Brace. Power Strike multiplies the damage after a crit, and Sunder's 30% comes after that. Sunder ends with the fight and does not fire again while it is active.

#### Scenario: Power Strike lands
- **GIVEN** the hero has Attack 20 and a charged Power Strike, and rolls no crit
- **WHEN** the next swing lands
- **THEN** it deals 50 damage and Power Strike's charge is 0

#### Scenario: A dodge doesn't waste it
- **GIVEN** Power Strike is charged
- **WHEN** the enemy dodges the hero's swing
- **THEN** Power Strike is still charged

#### Scenario: Brace softens a hit
- **GIVEN** the hero has 5 armor and a charged Brace
- **WHEN** an enemy hits for 105
- **THEN** the hero loses 40 HP

#### Scenario: Stagger before Brace
- **GIVEN** Stagger and Brace are both charged
- **WHEN** the enemy would swing
- **THEN** the swing is lost and Brace is still charged

#### Scenario: Plunder
- **GIVEN** Plunder is charged
- **WHEN** the hero beats an enemy that pays 12 gold
- **THEN** the hero gains 24 gold and Plunder's charge is 0

### Requirement: Same result however steps arrive
Skills SHALL give the same result whether steps are credited one at a time, in several syncs or all at once, including a skill learned or a boss beaten halfway.

#### Scenario: A split fight
- **GIVEN** a boss fight with Power Strike and Sunder equipped
- **WHEN** 60 steps are credited at once, and separately in 60 syncs from the same start
- **THEN** both end in the same state

### Requirement: Skills can be seen
The Gear screen SHALL list the slots, the known skills with their effect and charge, and the next skill with its milestone. In the corridor, the skill's name SHALL show when it fires.

#### Scenario: Before the first skill
- **GIVEN** the hero has never been below floor 2
- **WHEN** the player opens the Gear screen
- **THEN** it says that Power Strike is learned at floor 4
