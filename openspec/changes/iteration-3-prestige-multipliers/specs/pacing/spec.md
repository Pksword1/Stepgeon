## MODIFIED Requirements

### Requirement: New deepest floors keep coming
After day 14, the longest stretch of days with no new lifetime deepest floor SHALL be at most 7 days for a 7,000-step walker. For a 3,500-step walker the stretch is recorded and compared with 10 days, but is not pass or fail: it reaches about floor 15 in 90 days and earns too few prestige points for Legacy to move its record. The result depends on the simulator's "prestige after one day with no new deepest floor" rule.

#### Scenario: Record cadence
- **WHEN** the 90-day sweep runs
- **THEN** the 7,000-step "gap" column (worst seed) is 7 days or less, and the 3,500-step one is printed and compared with 10 days
