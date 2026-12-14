## MODIFIED Requirements

### Requirement: Prestige speeds up the next climb
After one prestige, the climb back to floor 10 SHALL take about 40% less time than the first climb for a 7,000-step walker (between 50% and 70% of the first climb's days), averaged over 20 seeds. (Until iteration 7 this was read from the sweep's 5 seeds; cycles are counted in whole days, so 5 seeds swing between about 0.6 and 0.8 with no balance change.)

#### Scenario: Second climb
- **WHEN** the sweep runs
- **THEN** its 20-seed line for the 7,000-step walker shows "cycle2" days divided by "first10" days between 0.5 and 0.7 (currently about 0.60); the 5-seed rows still print cycle2 for comparison
