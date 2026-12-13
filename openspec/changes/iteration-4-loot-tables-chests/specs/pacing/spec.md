## MODIFIED Requirements

### Requirement: Targets are measured with the simulator
Pacing SHALL be measured with `npm run sweep`: 3,500, 7,000 and 12,000-step walkers, 5 seeds, 3 app opens a day, the cheapest upgrade bought on every open, the gear the game puts on by itself (no swaps), and prestige after a day with no new deepest floor. A change that affects gameplay SHALL record the sweep output before and after.

#### Scenario: Checking a balance change
- **WHEN** a change touches a stat, formula, reward or rule
- **THEN** the sweep output for the old and new numbers is recorded in the change, and every target below is checked

#### Scenario: Long-run columns
- **WHEN** the sweep runs
- **THEN** it prints the 45-day results for the first-week targets and a 90-day block for the long-run targets, and runs the 7,000-step walker with alternative buy policies (never Attack, never HP, never Speed)

#### Scenario: Long-run column list
- **WHEN** the sweep runs
- **THEN** it prints, per walker, record cadence, depth per run, climb-back, dead-step share, walk-back steps and the distance to floor 1's first enemy on days 30, 60 and 90, the every-stat-matters ratios, and how far armor reaches

#### Scenario: Luck columns
- **WHEN** the sweep runs
- **THEN** it prints, per walker, the items found and kept in the first week, the share of first-week walks of 1,000+ steps that found an item, and the chests opened and items sold in the first week

### Requirement: First blackout teaches the loop
A 7,000-step walker SHALL black out for the first time on day 1 or 2.

#### Scenario: Early blackout
- **WHEN** the sweep runs
- **THEN** the 7,000-step "blackout" day is between 1.0 and 2.9 (currently 1.4)

### Requirement: First prestige within a week
A 7,000-step walker SHALL first reach floor 10 between day 4 and day 7, and a 3,500-step walker between day 8 and day 14. (Until iteration 4 the 3,500-step range was day 10 to 14; chests and rarer loot bring a slow walker's first prestige about two days forward, and Sam accepted that, since keeping slow and fast walkers level is not a goal.)

#### Scenario: Time to unlock prestige
- **WHEN** the sweep runs
- **THEN** the 7,000-step "first10" day is between 4 and 7 (currently 4.2) and the 3,500-step one is between 8 and 14 (currently 8.2)

### Requirement: Prestige speeds up the next climb
After one prestige, the climb back to floor 10 SHALL take about 40% less time than the first climb for a 7,000-step walker (between 50% and 70% of the first climb's days).

#### Scenario: Second climb
- **WHEN** the sweep runs
- **THEN** the 7,000-step "cycle2" days divided by "first10" days is between 0.5 and 0.7 (currently 2.6 / 4.2 ≈ 0.62)

### Requirement: Armor stays shallow
Armor SHALL make shallow floors safe without making the current floor safe: the best armor that drops on floor F (a full set of its tier, all Epic) SHALL fully block no enemy deeper than floor F + 2.

#### Scenario: Armor reach
- **WHEN** the sweep runs
- **THEN** it prints the widest margin between a floor and the deepest floor its armor fully blocks, which is 2 or less
