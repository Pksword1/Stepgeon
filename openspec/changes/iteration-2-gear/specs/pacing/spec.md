## MODIFIED Requirements

### Requirement: Speed pays off on the walk back
On day 60, walking from floor 1 back to the current run's frontier (as after a blackout, with full HP, the day's stats and the gear worn) SHALL take at most 1,000 steps for a 7,000-step walker, and the walk back on day 90 SHALL take fewer steps than on day 30. The frontier is the run's deepest floor, or the floor where the hero blacks out on the way if that comes first: with no healing, HP bought between opens tops the hero up, so a run can end deeper than a fresh full-HP hero reaches.

#### Scenario: Walk-back steps
- **WHEN** the 90-day sweep runs
- **THEN** the 7,000-step "walkback" on day 60 is 1,000 or less and day 90 is below day 30; the distance to floor 1's first enemy in steps is printed for the same days

### Requirement: First prestige within a week
A 7,000-step walker SHALL first reach floor 10 between day 4 and day 7, and a 3,500-step walker between day 10 and day 14.

#### Scenario: Time to unlock prestige
- **WHEN** the sweep runs
- **THEN** the 7,000-step "first10" day is between 4 and 7 (currently 5.4) and the 3,500-step one is between 10 and 14 (currently 10.4)

### Requirement: Prestige speeds up the next climb
After one prestige, the climb back to floor 10 SHALL take about 40% less time than the first climb for a 7,000-step walker (between 50% and 70% of the first climb's days).

#### Scenario: Second climb
- **WHEN** the sweep runs
- **THEN** the 7,000-step "cycle2" days divided by "first10" days is between 0.5 and 0.7 (currently 3.2 / 5.4 ≈ 0.59)

## ADDED Requirements

### Requirement: Armor stays shallow
Armor SHALL make shallow floors safe without making the current floor safe: the armor of all gear found by the time the hero reaches floor F (the newest item per slot) SHALL fully block no enemy deeper than floor F + 2.

#### Scenario: Armor reach
- **WHEN** the sweep runs
- **THEN** it prints, for floors 2 to 40, the deepest floor whose enemies the armor fully blocks, and the largest margin over the current floor is 2 or less
