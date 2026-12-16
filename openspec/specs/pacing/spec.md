# pacing Specification

## Purpose

Sets the pacing targets the balance numbers must hit for real walkers, measured by the seeded pacing simulator, so a balance change is judged by numbers before it is judged by feel on the phone.

## Requirements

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

### Requirement: Every walk pays off
For every walker, every app open with 1,000 or more new steps SHALL defeat at least one enemy.

#### Scenario: Short walk
- **WHEN** the player opens the app after 1,000 steps
- **THEN** the report shows at least one enemy defeated (sweep "reward" is 1.00)

### Requirement: First blackout teaches the loop
A 7,000-step walker SHALL black out for the first time on day 1 or 2.

#### Scenario: Early blackout
- **WHEN** the sweep runs
- **THEN** the 7,000-step "blackout" day is between 1.0 and 2.9 (currently 2.0)

### Requirement: First prestige within a week
A 7,000-step walker SHALL first reach floor 10 between day 3.5 and day 7, and a 3,500-step walker between day 6 and day 14. (Until iteration 4 the 3,500-step range was day 10 to 14, and until iteration 5 the ranges were day 4-7 and 8-14. Chests and rarer loot, then crafting, each bring the first prestige forward, and Sam accepted that both times rather than make enemies tougher.)

#### Scenario: Time to unlock prestige
- **WHEN** the sweep runs
- **THEN** the 7,000-step "first10" day is between 3.5 and 7 (currently 3.8) and the 3,500-step one is between 6 and 14 (currently 6.6)

### Requirement: Prestige speeds up the next climb
After one prestige, the climb back to floor 10 SHALL take about 40% less time than the first climb for a 7,000-step walker (between 50% and 70% of the first climb's days), averaged over 20 seeds. (Until iteration 7 this was read from the sweep's 5 seeds; cycles are counted in whole days, so 5 seeds swing between about 0.6 and 0.8 with no balance change.)

#### Scenario: Second climb
- **WHEN** the sweep runs
- **THEN** its 20-seed line for the 7,000-step walker shows "cycle2" days divided by "first10" days between 0.5 and 0.7 (currently 0.63); the 5-seed rows still print cycle2 for comparison

### Requirement: New deepest floors keep coming
After day 14, the longest stretch of days with no new lifetime deepest floor SHALL be at most 7 days for a 7,000-step walker on at least 18 of 20 seeds. (Until iteration 9 this was the worst of the sweep's 5 seeds; that one whole-day number flips between 5 and 10 days with no real change, and main itself has one of 20 seeds at 8 days.) For a 3,500-step walker the stretch is recorded and compared with 10 days, but is not pass or fail: it reaches about floor 15 in 90 days and earns too few prestige points for Legacy to move its record. The result depends on the simulator's rule of prestiging when the game shows the prestige hint.

#### Scenario: Record cadence
- **WHEN** the 90-day sweep runs
- **THEN** its 20-seed line for the 7,000-step walker shows 18 or more seeds with a gap of 7 days or less; the 5-seed "gap" columns are still printed, and the 3,500-step one is compared with 10 days

### Requirement: Each run ends deeper
Over 90 days, each prestige run SHALL end on average at least 1 floor deeper than the run before it for a 7,000-step walker, and at least 0.7 floors deeper for a 3,500-step walker.

#### Scenario: Depth per run
- **WHEN** the 90-day sweep runs
- **THEN** the 7,000-step "depth/run" is 1.0 or more and the 3,500-step one is 0.7 or more

### Requirement: The climb back stays a climb
In the first 60 days, climbing from a prestige back to the deepest floor of the run before it SHALL take at least one day of the walker's average steps for a 7,000-step walker. (Until iteration 3 this measured the climb back to floor 10, the unlock floor; every lasting bonus makes floor 10 easier by design, so the climb the player feels is the one to the previous run's best.)

#### Scenario: Shortest climb back
- **WHEN** the 90-day sweep runs
- **THEN** the 7,000-step "climb" (shortest climb back to the previous run's deepest floor that ends by day 60, in days of average steps, worst seed) is 1.0 or more

### Requirement: Little walking on solved floors
Over 90 days, at most 40% of a 7,000-step walker's steps SHALL be spent on floors 5 or more below the deepest floor of the current run.

#### Scenario: Dead-step share
- **WHEN** the 90-day sweep runs
- **THEN** the 7,000-step "dead" share is 40% or less

### Requirement: Speed pays off on the walk back
On day 60, walking from floor 1 back to the current run's frontier (as after a blackout, with full HP, the day's stats and the gear worn) SHALL take at most 1,000 steps for a 7,000-step walker, and the walk back on day 90 SHALL take fewer steps than on day 30. The frontier is the run's deepest floor, or the floor where the hero blacks out on the way if that comes first: with no healing, HP bought between opens tops the hero up, so a run can end deeper than a fresh full-HP hero reaches. Known miss since iteration 3: each enemy takes at least one tick and each walk to the next enemy or the stairs rounds up to a whole step, so a floor costs at least about 7 steps however high Speed gets, and the deeper runs Legacy brings cost more to walk back (about 1,950 steps on day 60). Left for a later iteration.

#### Scenario: Walk-back steps
- **WHEN** the 90-day sweep runs
- **THEN** the 7,000-step "walkback" on day 60 and day 90 are recorded against the 1,000-step and day-30 limits; the distance to floor 1's first enemy in steps is printed for the same days

### Requirement: Every stat matters
For a 7,000-step walker, never buying any one of Attack, HP or Speed SHALL make the first floor 10 at least 20% later than buying the cheapest of all three.

#### Scenario: Skipping a stat
- **WHEN** the sweep runs the never-Attack, never-HP and never-Speed policies
- **THEN** each one's first floor 10 day is at least 1.2 times the normal policy's

### Requirement: Feel is confirmed in a playtest
A change that affects gameplay SHALL be playtested for at least a few walks' worth of steps before it is archived, and the result noted in the change. Until the MVP timeline is finished the playtest runs in the Android emulator; after it, on a real phone with real walks. Passing the simulator targets is necessary but not enough.

#### Scenario: Playtest note
- **WHEN** a gameplay change is ready to archive
- **THEN** its tasks include a ticked playtest task and a short note on how it felt

### Requirement: Armor stays shallow
Armor SHALL make shallow floors safe without making the current floor safe: the best armor that drops on floor F (a full set of its tier, all Epic, with its set bonus) SHALL fully block no enemy deeper than floor F + 2.

#### Scenario: Armor reach
- **WHEN** the sweep runs
- **THEN** it prints the widest margin between a floor and the deepest floor its armor fully blocks, set bonus included, which is 2 or less

### Requirement: The logbook is a long chase
For a 7,000-step walker, the logbook SHALL have at least one creature entry and one place entry by the end of day 7, and SHALL not be complete by day 30. For a 3,500-step walker, at least one creature entry by the end of day 7.

#### Scenario: Logbook pace
- **WHEN** the 90-day sweep runs
- **THEN** the 7,000-step logbook line shows at least 1 creature and 1 place on day 7 and fewer than every entry (15 / 15 / 150) on day 30, and the 3,500-step line at least 1 creature on day 7
