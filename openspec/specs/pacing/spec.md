# pacing Specification

## Purpose

Sets the pacing targets the balance numbers must hit for real walkers, measured by the seeded pacing simulator, so a balance change is judged by numbers before it is judged by feel on the phone.

## Requirements

### Requirement: Targets are measured with the simulator
Pacing SHALL be measured with `npm run sweep`: 3,500, 7,000 and 12,000-step walkers, 5 seeds, 45 days, 3 app opens a day, the cheapest upgrade bought on every open, and prestige after a day with no new deepest floor. A change that affects gameplay SHALL record the sweep output before and after.

#### Scenario: Checking a balance change
- **WHEN** a change touches a stat, formula, reward or rule
- **THEN** the sweep output for the old and new numbers is recorded in the change, and every target below is checked

### Requirement: Every walk pays off
For every walker, every app open with 1,000 or more new steps SHALL defeat at least one enemy.

#### Scenario: Short walk
- **WHEN** the player opens the app after 1,000 steps
- **THEN** the report shows at least one enemy defeated (sweep "reward" is 1.00)

### Requirement: First blackout teaches the loop
A 7,000-step walker SHALL black out for the first time on day 1 or 2.

#### Scenario: Early blackout
- **WHEN** the sweep runs
- **THEN** the 7,000-step "blackout" day is between 1.0 and 2.9 (currently 1.2)

### Requirement: First prestige within a week
A 7,000-step walker SHALL first reach floor 10 between day 4 and day 7, and a 3,500-step walker between day 10 and day 14.

#### Scenario: Time to unlock prestige
- **WHEN** the sweep runs
- **THEN** the 7,000-step "first10" day is between 4 and 7 (currently 5.4) and the 3,500-step one is between 10 and 14 (currently 10.2)

### Requirement: Prestige speeds up the next climb
After one prestige, the climb back to floor 10 SHALL take about 40% less time than the first climb for a 7,000-step walker (between 50% and 70% of the first climb's days).

#### Scenario: Second climb
- **WHEN** the sweep runs
- **THEN** the 7,000-step "cycle2" days divided by "first10" days is between 0.5 and 0.7 (currently 3.2 / 5.4 ≈ 0.59)

### Requirement: Feel is confirmed on a phone
A change that affects gameplay SHALL be played on a real phone for at least a few real walks before it is archived, and the result noted in the change. Passing the simulator targets is necessary but not enough.

#### Scenario: Playtest note
- **WHEN** a gameplay change is ready to archive
- **THEN** its tasks include a ticked playtest task and a short note on how it felt
