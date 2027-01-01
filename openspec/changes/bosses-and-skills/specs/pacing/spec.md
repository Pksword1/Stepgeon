# Spec Delta

## ADDED Requirements

### Requirement: Bosses fall within days
For a 7,000-step walker, the median time from first reaching floor 10, 20 and 30 to first reaching the floor after it SHALL be at most 10 days for each, over 20 seeds.

#### Scenario: Time at a boss
- **WHEN** the 90-day sweep runs
- **THEN** its 20-seed line shows a median of 10 days or less for each of the three bosses

### Requirement: No best pair of skills
For a 7,000-step walker, every pair of Power Strike, Brace, Sunder and Stagger SHALL end day 90 with an average deepest floor within 3 floors of the other pairs, over 20 seeds.

#### Scenario: Comparing pairs
- **WHEN** the sweep runs the skill pairs
- **THEN** the best and the worst pair are at most 3 floors apart on day 90

## MODIFIED Requirements

### Requirement: Targets are measured with the simulator
Pacing SHALL be measured with `npm run sweep`: 3,500, 7,000 and 12,000-step walkers, 5 seeds, 3 app opens a day, the cheapest upgrade bought on every open, the gear the game puts on by itself (no swaps), the best gear upgrade it can afford crafted on every open (rarest first), and prestige at the first app open where the game shows the prestige hint (5,000 steps with no new deepest floor in the run, once prestige is unlocked). On every open the simulated player also collects, builds what it can afford, drinks what it needs to reach the next open, brews and plants the kind it is shortest of, with opens at 8:00, 14:30 and 21:00. The simulated player equips Power Strike, then Brace in the second slot, and the sweep also runs the 7,000-step walker with every other pair of combat skills. Set bonuses count wherever the worn gear forms a set; the simulator does not swap or craft to chase a set. A change that affects gameplay SHALL record the sweep output before and after.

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

#### Scenario: Boss and skill columns
- **WHEN** the sweep runs
- **THEN** it prints, per walker, for the bosses on floors 10, 20 and 30, the tries, the steps fought and the days from reaching the floor to passing the boss, and the 7,000-step depth on days 30 and 90 for each skill pair

### Requirement: New deepest floors keep coming
After day 14, the longest stretch of days with no new lifetime deepest floor SHALL be at most 28 days for a 7,000-step walker on at least 18 of 20 seeds. (Until bosses this was 24 days; a boss holds the record at its floor for some days.) (Until the Hometown core this was 7 days. Sam chose a slower climb on 2026-12-30, and the tougher floors below 10 that give it also space the records out.) (Until iteration 9 this was the worst of the sweep's 5 seeds; that one whole-day number flips between 5 and 10 days with no real change, and main itself has one of 20 seeds at 8 days.) For a 3,500-step walker the stretch is recorded, but is not pass or fail. The result depends on the simulator's rule of prestiging when the game shows the prestige hint.

#### Scenario: Record cadence
- **WHEN** the 90-day sweep runs
- **THEN** its 20-seed line for the 7,000-step walker shows 18 or more seeds with a gap of 28 days or less; the 5-seed "gap" columns are still printed

### Requirement: First prestige within a week
A 7,000-step walker SHALL first reach floor 10 between day 3.5 and day 7, and a 3,500-step walker between day 5 and day 14. (Until hero skills the 3,500-step range was day 6 to 14; the first skills come before floor 10. Until iteration 4 the 3,500-step range was day 10 to 14, and until iteration 5 the ranges were day 4-7 and 8-14. Chests and rarer loot, then crafting, each bring the first prestige forward, and Sam accepted that both times rather than make enemies tougher.)

#### Scenario: Time to unlock prestige
- **WHEN** the sweep runs
- **THEN** the 7,000-step "first10" day is between 3.5 and 7 (currently 3.8) and the 3,500-step one is between 5 and 14
