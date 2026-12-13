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
- **THEN** it prints, per walker, the items found in the first week and the share of first-week walks of 1,000+ steps that found an item

### Requirement: Speed pays off on the walk back
On day 60, walking from floor 1 back to the current run's frontier (as after a blackout, with full HP, the day's stats and the gear worn) SHALL take at most 1,000 steps for a 7,000-step walker, and the walk back on day 90 SHALL take fewer steps than on day 30. The frontier is the run's deepest floor, or the floor where the hero blacks out on the way if that comes first: with no healing, HP bought between opens tops the hero up, so a run can end deeper than a fresh full-HP hero reaches.

#### Scenario: Walk-back steps
- **WHEN** the 90-day sweep runs
- **THEN** the 7,000-step "walkback" on day 60 is 1,000 or less and day 90 is below day 30; the distance to floor 1's first enemy in steps is printed for the same days

### Requirement: First prestige within a week
A 7,000-step walker SHALL first reach floor 10 between day 4 and day 7, and a 3,500-step walker between day 10 and day 14.

#### Scenario: Time to unlock prestige
- **WHEN** the sweep runs
- **THEN** the 7,000-step "first10" day is between 4 and 7 (currently 5.0) and the 3,500-step one is between 10 and 14 (currently 10.4)

### Requirement: Prestige speeds up the next climb
After one prestige, the climb back to floor 10 SHALL take about 40% less time than the first climb for a 7,000-step walker (between 50% and 70% of the first climb's days).

#### Scenario: Second climb
- **WHEN** the sweep runs
- **THEN** the 7,000-step "cycle2" days divided by "first10" days is between 0.5 and 0.7 (currently 3.6 / 5.0 ≈ 0.72, just over)

## REMOVED Requirements

### Requirement: Slow walkers play the same game
**Reason**: Sam, 2026-12-13: Stepgeon is single-player and meant to get people walking more; how far a 3,500-step walker trails a 12,000-step walker is not a goal.
**Migration**: The sweep no longer prints the walker spread. The 3,500-step targets on first floor 10, record cadence and depth per run stay.

## ADDED Requirements

### Requirement: Armor stays shallow
Armor SHALL make shallow floors safe without making the current floor safe: the best armor that drops on floor F (a full set of its tier) SHALL fully block no enemy deeper than floor F + 2.

#### Scenario: Armor reach
- **WHEN** the sweep runs
- **THEN** it prints the widest margin between a floor and the deepest floor its armor fully blocks, which is 2 or less
