# pacing Specification Delta

## MODIFIED Requirements

### Requirement: Targets are measured with the simulator
Pacing SHALL be measured with `npm run sweep`: 3,500, 7,000 and 12,000-step walkers, 5 seeds, 3 app opens a day, the cheapest upgrade bought on every open, the gear the game puts on by itself (no swaps), the best gear upgrade it can afford crafted on every open (rarest first), and prestige at the first app open where the game shows the prestige hint (5,000 steps with no new deepest floor in the run, once prestige is unlocked). On every open the simulated player also collects, builds what it can afford, drinks what it needs to reach the next open, brews and plants the kind it is shortest of, with opens at 8:00, 14:30 and 21:00. Set bonuses count wherever the worn gear forms a set; the simulator does not swap or craft to chase a set. A change that affects gameplay SHALL record the sweep output before and after.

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

#### Scenario: Hometown columns
- **WHEN** the sweep runs
- **THEN** it prints, per walker, the day each building is built, the potions drunk, the share of steps with a potion running and the unspent Homestones

### Requirement: New deepest floors keep coming
After day 14, the longest stretch of days with no new lifetime deepest floor SHALL be at most 24 days for a 7,000-step walker on at least 18 of 20 seeds. (Until the Hometown core this was 7 days. Sam chose a slower climb on 2026-12-30, and the tougher floors below 10 that give it also space the records out.) (Until iteration 9 this was the worst of the sweep's 5 seeds; that one whole-day number flips between 5 and 10 days with no real change, and main itself has one of 20 seeds at 8 days.) For a 3,500-step walker the stretch is recorded, but is not pass or fail. The result depends on the simulator's rule of prestiging when the game shows the prestige hint.

#### Scenario: Record cadence
- **WHEN** the 90-day sweep runs
- **THEN** its 20-seed line for the 7,000-step walker shows 18 or more seeds with a gap of 24 days or less; the 5-seed "gap" columns are still printed

### Requirement: Every stat matters
For a 7,000-step walker, never buying any one of Attack, HP or Speed SHALL make the first floor 10 at least 15% later than buying the cheapest of all three, averaged over 20 seeds. (Until the Hometown core this was 20% over 5 seeds. The Attack potion makes up for part of a skipped stat.)

#### Scenario: Skipping a stat
- **WHEN** the sweep runs the never-Attack, never-HP and never-Speed policies
- **THEN** each one's first floor 10 day is at least 1.15 times the normal policy's

## ADDED Requirements

### Requirement: The long climb stays slow
A 7,000-step walker SHALL have a lifetime deepest floor between 19 and 25 on day 30 and between 32 and 42 on day 90, averaged over 20 seeds.

#### Scenario: Depth by day
- **WHEN** the 90-day sweep runs
- **THEN** its 20-seed line shows both averages inside these ranges
