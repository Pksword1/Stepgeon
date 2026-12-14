## MODIFIED Requirements

### Requirement: Targets are measured with the simulator
Pacing SHALL be measured with `npm run sweep`: 3,500, 7,000 and 12,000-step walkers, 5 seeds, 3 app opens a day, the cheapest upgrade bought on every open, the gear the game puts on by itself (no swaps), the best gear upgrade it can afford crafted on every open (rarest first), and prestige after a day with no new deepest floor. Set bonuses count wherever the worn gear forms a set; the simulator does not swap or craft to chase a set. A change that affects gameplay SHALL record the sweep output before and after.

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
- **THEN** it prints, per walker, the items found and kept in the first week, the share of first-week walks of 1,000+ steps that found an item, the chests opened and items sold in the first week, the items crafted in the first week, and the share of first-week steps walked with a 2-piece and with a 3-piece set bonus

### Requirement: Armor stays shallow
Armor SHALL make shallow floors safe without making the current floor safe: the best armor that drops on floor F (a full set of its tier, all Epic, with its set bonus) SHALL fully block no enemy deeper than floor F + 2.

#### Scenario: Armor reach
- **WHEN** the sweep runs
- **THEN** it prints the widest margin between a floor and the deepest floor its armor fully blocks, set bonus included, which is 2 or less

### Requirement: Prestige speeds up the next climb
After one prestige, the climb back to floor 10 SHALL take about 40% less time than the first climb for a 7,000-step walker (between 50% and 70% of the first climb's days).

#### Scenario: Second climb
- **WHEN** the sweep runs
- **THEN** the 7,000-step "cycle2" days divided by "first10" days is between 0.5 and 0.7 (currently 3.0 / 3.8 ≈ 0.79 on the sweep's 5 seeds, a known miss for iteration 7's head starts; 0.62 over 20 seeds)
