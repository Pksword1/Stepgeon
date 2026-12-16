# prestige Specification

## Purpose

Gives long-term progress once a run stalls: after reaching floor 10 the player can return to the surface, giving up gold and gold upgrades for prestige points that buy permanent upgrades, so every later climb is faster and goes deeper.

## Requirements

### Requirement: Prestige unlocks at floor 10
Prestige SHALL be available once the deepest floor reached in the current cycle is at least 10 (the unlock floor). Before that the app shows how far there is to go.

#### Scenario: Locked
- **GIVEN** the deepest floor this cycle is 9
- **WHEN** the player looks for prestige
- **THEN** it is not available and the app says to reach floor 10

#### Scenario: Unlocked after a blackout
- **GIVEN** the hero reached floor 10, then blacked out to floor 1
- **WHEN** the player looks for prestige
- **THEN** it is available, because the deepest floor this cycle is still 10

### Requirement: Points scale with depth
A prestige SHALL pay prestige points that grow with the deepest floor reached this cycle, so going deeper before prestiging pays more (currently floor(4 × 1.4^(deepest − 10)): 4 points at floor 10, 21 at floor 15).

#### Scenario: Deeper pays more
- **WHEN** comparing a prestige at deepest floor 10 with one at deepest floor 15
- **THEN** they pay 4 and 21 points

### Requirement: What a prestige resets
A prestige SHALL reset gold to 0, gold upgrades to level 0, the bag to empty, the hero to the start of floor 1 with full HP, and the cycle's deepest floor to 1. Worn gear and crafting components SHALL reset to the Head Start kit (nothing at Head Start level 0). It SHALL keep prestige points, permanent upgrades, the prestige count, lifetime records and the logbook. The app asks the player to tap twice to confirm.

#### Scenario: Prestiging
- **GIVEN** the hero has 500 gold, Attack level 6, a Copper Maul and Wooden Boots worn, a Wooden Sword in the bag, 14 Scrap, deepest floor 12, 2 unspent points and Head Start at level 0
- **WHEN** the player prestiges
- **THEN** gold is 0, Attack is level 0, every slot and the bag are empty, the hero has no components, the hero is on floor 1, unspent points are 2 plus the points paid, and the prestige count goes up by 1

#### Scenario: Prestiging with a Head Start
- **GIVEN** Head Start is at level 2 and the hero wears an Epic Iron Maul and Iron Mail with 30 Scrap
- **WHEN** the player prestiges
- **THEN** the hero wears a Wooden Sword, Wooden Helm, Wooden Mail and Wooden Boots (all Common), carries no components, and the bag is empty

#### Scenario: Prestiging keeps the logbook
- **GIVEN** the logbook has 6 creature, 4 place and 40 item entries
- **WHEN** the player prestiges
- **THEN** the logbook and its bonuses are unchanged

### Requirement: Permanent upgrades
The player SHALL be able to spend prestige points on four permanent upgrades that survive prestige: Might (+20% Attack per level), Vigor (+20% max HP), Stride (+10% Speed) and Greed (+20% enemy gold). Bonuses add up per level and multiply the gold-upgraded stat. The cost of each upgrade rises with its own level (currently ceil(1.6^level): 1, 2, 3, 5, 7, 11 …).

#### Scenario: Buying Might
- **GIVEN** the player has 3 points and Might is at level 0
- **WHEN** the player buys Might
- **THEN** points drop to 2 and Attack is 20% higher

#### Scenario: Not enough points
- **GIVEN** the player has 1 point and the next Vigor level costs 2
- **WHEN** the player tries to buy it
- **THEN** nothing changes

### Requirement: Legacy multiplies across all runs
The player SHALL be able to spend prestige points on a fifth permanent upgrade, Legacy, that survives prestige. Its bonus compounds: each level multiplies Attack and max HP by one factor (currently ×1.15) and Speed by a smaller one (currently ×1.03), on top of everything else. Its cost rises with its level from a higher start than the other four (currently 5 × 1.6^level, rounded up: 5, 8, 13, 21 …). A level bought mid-run also raises current HP by the max HP gained.

#### Scenario: Buying Legacy
- **GIVEN** the player has 6 points, Legacy is at level 0, and the hero has 40 Attack, 200 max HP, 150 current HP and Speed 2
- **WHEN** the player buys Legacy
- **THEN** points drop to 1, Attack is 46, max HP is 230, current HP is 180 and Speed is 2.06

#### Scenario: Levels compound
- **WHEN** Legacy is at level 10
- **THEN** Attack and max HP are about 4.05 times and Speed about 1.34 times what they would be at level 0

#### Scenario: Not enough points
- **GIVEN** the player has 7 points and Legacy is at level 1 (next level costs 8)
- **WHEN** the player tries to buy it
- **THEN** nothing changes

#### Scenario: Kept through prestige
- **GIVEN** Legacy is at level 3
- **WHEN** the player prestiges
- **THEN** Legacy is still at level 3 and the fresh hero starts with its bonus

### Requirement: Head Start
The player SHALL be able to spend prestige points on a sixth permanent upgrade, Head Start, that decides what each run starts with. It has three levels, each adding to the ones before: level 1 a Wooden Sword, level 2 the Wooden Helm, Mail and Boots (a full Wooden set), level 3 a pouch of components (currently 12 Scrap, 14 Hide and 4 Tusk). Kit items are Common. Levels cost 2, 4 and 8 points (currently); after level 3 it is maxed and cannot be bought. Head Start survives prestige.

#### Scenario: Buying level 1
- **GIVEN** the player has 3 points, Head Start is at level 0, and the hero is bare-handed on floor 1
- **WHEN** the player buys Head Start
- **THEN** points drop to 1 and the hero wears a Wooden Sword

#### Scenario: Paid out at once, through the usual rules
- **GIVEN** Head Start is at level 1, the hero wears Copper Mail and auto-equip is on
- **WHEN** the player buys level 2
- **THEN** the Wooden Helm and Boots go on, the Wooden Mail goes to the bag, and the Copper Mail stays on

#### Scenario: Components on the spot
- **GIVEN** Head Start is at level 2 and the hero carries 3 Scrap
- **WHEN** the player buys level 3
- **THEN** the hero carries 15 Scrap, 14 Hide and 4 Tusk

#### Scenario: Maxed
- **GIVEN** Head Start is at level 3 and the player has 50 points
- **WHEN** the player looks at the shop
- **THEN** Head Start shows as maxed and cannot be bought

#### Scenario: Blackout keeps what you have
- **GIVEN** Head Start is at level 2 and the hero has swapped the Wooden Sword for a Copper Maul
- **WHEN** the hero blacks out
- **THEN** the hero keeps the Copper Maul (blackout keeps gear; the kit is only handed out by prestige and by buying a level)

### Requirement: Prestige hint after a stall
The game SHALL count the steps walked since the current run last reached a new deepest floor. A new deepest floor and a prestige reset the count to 0. Once prestige is unlocked and the count reaches 5,000 steps, the game SHALL suggest a prestige: the "While you walked…" card adds a line naming the count, the points a prestige would pay now and how many Legacy levels those points buy (on top of the points already held and the Legacy level owned), and the prestige button is highlighted with a short line naming the count. The hint is advice only; it never prestiges on its own.

#### Scenario: Stalled run
- **GIVEN** prestige is unlocked, the run's deepest floor is 28, the player holds no points and owns no Legacy level, and the hero has walked 6,200 steps since reaching floor 28
- **WHEN** the player opens the app
- **THEN** the card says "No new deepest floor in your last 6,200 steps (this run's best: floor 28). Returning to the surface now pays 1,707 points (11 Legacy levels)." and the prestige button is highlighted with "Good time: no new deepest floor in your last 6,200 steps"

#### Scenario: Still going deeper
- **GIVEN** prestige is unlocked
- **WHEN** a walk reaches a new deepest floor for the run
- **THEN** the count starts again from 0 and no hint shows until it reaches 5,000 steps

#### Scenario: Before floor 10
- **GIVEN** the run has not reached floor 10
- **WHEN** 8,000 steps pass with no new deepest floor
- **THEN** no hint shows

#### Scenario: Prestige resets the count
- **WHEN** the player prestiges
- **THEN** the count is 0 and the hint is gone

#### Scenario: Same count step by step or in bulk
- **WHEN** a walk is credited all at once or one step at a time
- **THEN** the count is the same

### Requirement: Max on permanent upgrades
Each permanent upgrade SHALL offer a Max action that buys as many levels of that one upgrade as the prestige points allow, one level at a time at the usual rising cost, with the same effects as buying them one by one (Vigor and Legacy raise current HP, Head Start pays out each level's kit and stops at its last level). With fewer points than one level, Max does nothing.

#### Scenario: Max Legacy
- **GIVEN** 1,694 points and Legacy level 0
- **WHEN** the player taps Max on Legacy
- **THEN** Legacy rises to level 11 (1,461 points) and 233 points are left, fewer than level 12's 880

#### Scenario: Maxed Head Start
- **GIVEN** Head Start is at its last level
- **THEN** its row shows "Maxed" and no Max button

#### Scenario: Max Head Start
- **GIVEN** 100 points and Head Start level 1
- **WHEN** the player taps Max on Head Start
- **THEN** Head Start reaches level 3, both levels' kits are handed out, and 88 points are left
