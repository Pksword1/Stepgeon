## ADDED Requirements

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
