# hometown Specification

## Purpose

Gives the player a town to come back to: steps earn Homestones, Homestones build it, and the farm and stove turn time and dungeon finds into potions for the next walks.

## ADDED Requirements

### Requirement: The Hometown opens at floor 2
The main screen SHALL show a Hometown button once the lifetime deepest floor is 2 or more. The screen SHALL show the Homestones, each building, and the next building with the floor that reveals it.

#### Scenario: Before floor 2
- **GIVEN** a new game on floor 1
- **THEN** there is no Hometown button

#### Scenario: Next building
- **GIVEN** the lifetime deepest floor is 3
- **THEN** the Farm is shown, and the Stove is named with "Reach floor 5"

### Requirement: Steps earn Homestones
From floor 2 on, the hero SHALL earn 1 Homestone per 500 credited steps, carrying the remainder, and 1 for each new deepest floor of the current run.

#### Scenario: Small syncs add up
- **WHEN** 300 steps and then 200 steps are credited with no new floor
- **THEN** exactly 1 Homestone is earned

#### Scenario: New floors
- **GIVEN** the run's deepest floor is 4
- **WHEN** a walk of 1,000 steps reaches floor 6
- **THEN** 4 Homestones are earned

#### Scenario: Climbing back after a blackout
- **GIVEN** the run's deepest floor is 6 and the hero blacked out
- **WHEN** the hero reaches floor 5 again
- **THEN** no Homestone is earned for that floor

### Requirement: Floors reveal buildings and Homestones build them
A building SHALL be revealed by the lifetime deepest floor and built with Homestones: the Farm with one plot at floor 2 for 5, the Stove at floor 5 for 10, and a second and third plot at floor 7 for 15 and 33. A building is ready at once when paid for. Plots need the Farm.

#### Scenario: Building the Farm
- **GIVEN** the lifetime deepest floor is 2 and the player has 6 Homestones
- **WHEN** the player builds the Farm
- **THEN** the Farm has 1 empty plot and 1 Homestone is left

#### Scenario: Not enough or not revealed
- **WHEN** the player has 9 Homestones at floor 5, or 50 Homestones at floor 4
- **THEN** the Stove can't be built and nothing is spent

### Requirement: Crops grow by the clock
An empty plot SHALL take any known crop, for free: Sunroot from the start, and Glowcap from lifetime deepest floor 13. Sunroot grows in 2 hours and Glowcap in 6, and each gives 3 herbs. Ripe crops SHALL be collected on the next app open and SHALL never wither. Steps don't change the growing time.

#### Scenario: Ripe on the next open
- **GIVEN** Sunroot was planted at 8:00
- **WHEN** the app opens at 14:30
- **THEN** the player gains 3 Sunroot herbs and the plot is empty

#### Scenario: Away for a week
- **GIVEN** Sunroot was planted 7 days ago
- **WHEN** the app opens
- **THEN** the player gains 3 Sunroot herbs, once

#### Scenario: Clock set back
- **GIVEN** Sunroot was planted and the phone's clock is then set back one day
- **WHEN** the app opens
- **THEN** the plot has at most 2 hours left

### Requirement: The Stove brews potions
The Stove SHALL brew one batch of up to 3 potions of one kind at a time. A Sunroot potion costs 3 Sunroot and 2 Hide and the batch takes 1 hour; a Glowcap potion costs 3 Glowcap and 3 Hide and takes 3 hours. Hide costs are multiplied by the tier of the run's deepest floor. Finished potions SHALL go to the shelf on the next app open. The shelf holds 6 of each kind, and a batch can't be larger than the free space for it.

#### Scenario: Brewing at tier 2
- **GIVEN** the run's deepest floor is 7 (tier 2), with 6 Sunroot and 10 Hide
- **WHEN** the player brews 2 Sunroot potions
- **THEN** 0 Sunroot and 2 Hide are left, and the potions are on the shelf at the first app open an hour or more later

#### Scenario: Shelf almost full
- **GIVEN** 5 Sunroot potions are on the shelf
- **THEN** at most 1 more can be brewed

### Requirement: Potions last for steps
Drinking a potion SHALL affect the next 2,500 steps: Sunroot +20% Attack, Glowcap +25% Speed. Different potions work together. Drinking more of the same kind SHALL add time, not strength, up to 7,500 steps. Potions SHALL never restore HP. A potion keeps running through a blackout and a prestige. The main screen SHALL show running potions with the steps left, and the boosted stats.

#### Scenario: Running out mid-walk
- **GIVEN** a Sunroot potion with 1,000 steps left
- **WHEN** 3,000 steps are credited
- **THEN** the first 1,000 steps use the boosted Attack and the other 2,000 don't, with the same result as crediting them one at a time

#### Scenario: Lining up potions
- **GIVEN** a Sunroot potion with 5,500 steps left
- **THEN** another Sunroot potion can't be drunk until 5,000 or fewer are left

### Requirement: Tending is quick
The Hometown screen SHALL have a "Repeat all" button that replants every empty plot with its last crop and brews the last potion again, as many as can be paid for up to a full batch. Drinking stays a separate tap.

#### Scenario: One tap
- **GIVEN** two empty plots that last grew Sunroot and Glowcap, and an idle Stove that last brewed Sunroot potions with herbs and Hide for 2
- **WHEN** the player taps "Repeat all"
- **THEN** both plots grow the same crops again and 2 Sunroot potions are brewing

#### Scenario: Nothing to repeat
- **GIVEN** every plot is growing and the Stove is brewing
- **THEN** "Repeat all" is greyed out
