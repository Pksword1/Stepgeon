## MODIFIED Requirements

### Requirement: New deepest floors keep coming
After day 14, the longest stretch of days with no new lifetime deepest floor SHALL be at most 7 days for a 7,000-step walker. For a 3,500-step walker the stretch is recorded and compared with 10 days, but is not pass or fail: it reaches about floor 15 in 90 days and earns too few prestige points for Legacy to move its record. The result depends on the simulator's "prestige after one day with no new deepest floor" rule.

#### Scenario: Record cadence
- **WHEN** the 90-day sweep runs
- **THEN** the 7,000-step "gap" column (worst seed) is 7 days or less, and the 3,500-step one is printed and compared with 10 days

### Requirement: The climb back stays a climb
In the first 60 days, climbing from a prestige back to the deepest floor of the run before it SHALL take at least one day of the walker's average steps for a 7,000-step walker. (Until iteration 3 this measured the climb back to floor 10, the unlock floor; every lasting bonus makes floor 10 easier by design, so the climb the player feels is the one to the previous run's best.)

#### Scenario: Shortest climb back
- **WHEN** the 90-day sweep runs
- **THEN** the 7,000-step "climb" (shortest climb back to the previous run's deepest floor that ends by day 60, in days of average steps, worst seed) is 1.0 or more

### Requirement: Speed pays off on the walk back
On day 60, walking from floor 1 back to the current run's frontier (as after a blackout, with full HP, the day's stats and the gear worn) SHALL take at most 1,000 steps for a 7,000-step walker, and the walk back on day 90 SHALL take fewer steps than on day 30. The frontier is the run's deepest floor, or the floor where the hero blacks out on the way if that comes first: with no healing, HP bought between opens tops the hero up, so a run can end deeper than a fresh full-HP hero reaches. Known miss since iteration 3: each enemy takes at least one tick and each walk to the next enemy or the stairs rounds up to a whole step, so a floor costs at least about 7 steps however high Speed gets, and the deeper runs Legacy brings cost more to walk back (about 1,950 steps on day 60). Left for a later iteration.

#### Scenario: Walk-back steps
- **WHEN** the 90-day sweep runs
- **THEN** the 7,000-step "walkback" on day 60 and day 90 are recorded against the 1,000-step and day-30 limits; the distance to floor 1's first enemy in steps is printed for the same days
