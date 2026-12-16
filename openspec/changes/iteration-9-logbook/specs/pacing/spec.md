## MODIFIED Requirements

### Requirement: Targets are measured with the simulator
Pacing SHALL be measured with `npm run sweep`: 3,500, 7,000 and 12,000-step walkers, 5 seeds, 3 app opens a day, the cheapest upgrade bought on every open, the gear the game puts on by itself (no swaps), the best gear upgrade it can afford crafted on every open (rarest first), and prestige at the first app open where the game shows the prestige hint (5,000 steps with no new deepest floor in the run, once prestige is unlocked). Set bonuses count wherever the worn gear forms a set; the simulator does not swap or craft to chase a set. A change that affects gameplay SHALL record the sweep output before and after.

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
- **THEN** it prints, per walker, the day each biome is first reached, the items found and kept in the first week, the share of first-week walks of 1,000+ steps that found an item, the chests opened and items sold in the first week, the items crafted in the first week, the share of first-week steps walked with a 2-piece and with a 3-piece set bonus, and the logbook's creature, place and item entries on days 7, 30, 45 and 90

### Requirement: New deepest floors keep coming
After day 14, the longest stretch of days with no new lifetime deepest floor SHALL be at most 7 days for a 7,000-step walker on at least 18 of 20 seeds. (Until iteration 9 this was the worst of the sweep's 5 seeds; that one whole-day number flips between 5 and 10 days with no real change, and main itself has one of 20 seeds at 8 days.) For a 3,500-step walker the stretch is recorded and compared with 10 days, but is not pass or fail: it reaches about floor 15 in 90 days and earns too few prestige points for Legacy to move its record. The result depends on the simulator's rule of prestiging when the game shows the prestige hint.

#### Scenario: Record cadence
- **WHEN** the 90-day sweep runs
- **THEN** its 20-seed line for the 7,000-step walker shows 18 or more seeds with a gap of 7 days or less; the 5-seed "gap" columns are still printed, and the 3,500-step one is compared with 10 days

## ADDED Requirements

### Requirement: The logbook is a long chase
For a 7,000-step walker, the logbook SHALL have at least one creature entry and one place entry by the end of day 7, and SHALL not be complete by day 30. For a 3,500-step walker, at least one creature entry by the end of day 7.

#### Scenario: Logbook pace
- **WHEN** the 90-day sweep runs
- **THEN** the 7,000-step logbook line shows at least 1 creature and 1 place on day 7 and fewer than every entry (15 / 15 / 150) on day 30, and the 3,500-step line at least 1 creature on day 7
