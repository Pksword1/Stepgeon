## MODIFIED Requirements

### Requirement: First blackout teaches the loop
A 7,000-step walker SHALL black out for the first time on day 1 or 2.

#### Scenario: Early blackout
- **WHEN** the sweep runs
- **THEN** the 7,000-step "blackout" day is between 1.0 and 2.9 (currently 2.0)

### Requirement: First prestige within a week
A 7,000-step walker SHALL first reach floor 10 between day 4 and day 7, and a 3,500-step walker between day 10 and day 14.

#### Scenario: Time to unlock prestige
- **WHEN** the sweep runs
- **THEN** the 7,000-step "first10" day is between 4 and 7 (currently 5.4) and the 3,500-step one is between 10 and 14 (currently 10.2)

### Requirement: Prestige speeds up the next climb
After one prestige, the climb back to floor 10 SHALL take about 40% less time than the first climb for a 7,000-step walker (between 50% and 70% of the first climb's days).

#### Scenario: Second climb
- **WHEN** the sweep runs
- **THEN** the 7,000-step "cycle2" days divided by "first10" days is between 0.5 and 0.7 (currently 3.6 / 5.4 ≈ 0.67)
