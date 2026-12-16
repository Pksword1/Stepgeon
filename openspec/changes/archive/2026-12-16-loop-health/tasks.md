# Tasks

## 1. Prestige hint

- [x] 1.1 Balance: hint threshold (5,000 steps) as a named constant
- [x] 1.2 Count steps since the run's last new deepest floor in the delve (reset on a new deepest floor and on prestige); tests: bulk equals step by step, reset mid-walk, blackouts keep counting, prestige resets
- [x] 1.3 Hint helper (unlocked and count ≥ threshold) and Legacy levels a number of points buys from the current level; tests: below floor 10, at threshold, Legacy count with points already held
- [x] 1.4 Card line and highlighted prestige button with its short line; check in the web preview

## 2. Buy max

- [x] 2.1 Spend all gold (cheapest first, ties Attack, HP, Speed; HP top-up); move the sim onto it; tests: buys until nothing is affordable, unaffordable does nothing
- [x] 2.2 Max on a permanent upgrade (Vigor and Legacy top up HP, Head Start pays out each level and stops at level 3); tests
- [x] 2.3 Shop buttons: "Spend all gold" and a Max per permanent row; check in the web preview

## 3. Save

- [x] 3.1 Save version 13; v12 (and older) saves load with the count at 0; tests

## 4. Pacing and playtest

- [x] 4.1 Sim prestiges at the first open where the hint shows; sweep says which rule it used
- [x] 4.2 Run `npm run sweep` (and `npm run simulate` for detail); record before and after for 3.5k, 7k and 12k in `sweep.md`
- [x] 4.3 Confirm the pacing targets hold, or update the pacing spec in this change with the reason
- [x] 4.4 Playtest in the Android emulator: a v12 save loads; walk past floor 10 until the hint shows on the card and the button; Spend all gold and Max after a prestige; a few walks' worth of steps
- [x] 4.5 Playtest note in this file (what felt right, what felt off); Sam ticks the playtest
- [x] 4.6 `roadmap.md` and `decisions.md` updated (loop health done; prestige point retune measured and kept at 1.4)
- [x] 4.7 `npm run check` passes

## Playtest note (emulator, 2026-12-16)

Main at bc417da on the PC's dev client (no rebuild). Steps written with Health Connect Toolbox on 2026-12-16 (30-minute records): 09:22 6,000; 08:00 5,500; 07:00 3,000; 06:00 4,000; 05:00 1,500; 04:00 3,000; 03:00 3,000 (26,000 in all). Screenshots in `H:\GitHub\Stepgeon\playtest-loop-health` on the PC.

- A v12 save (floor 9, deepest 23, 10,126 gold, 5 prestiges) loaded unchanged as v13 with the count at 0. Pass.
- After a walk that reached deepest 24 and a 5,500-step walk with no new deepest floor, the card said "No new deepest floor in 5,833 steps. Returning to the surface now pays 444 points (3 Legacy levels)." and the prestige button had the gold border and "Good time: …". Points and Legacy levels match the formulas. Pass.
- A walk reaching deepest 26 cleared the line and the border; 4,000 steps later it was back (6,001 steps, 871 points, 5 Legacy levels). Pass.
- Prestige (two taps) paid 871 points, reset to floor 1 with the count at 0. Pass.
- Spend all gold: 33,606 gold bought 16 levels cheapest first and left 3,259 (below the cheapest 4,269), then greyed out; on the new run 63 gold bought 5 levels. Pass.
- Max: Legacy bought exactly the 5 levels the hint promised (871 → 40 points), Stride 3 (40 → 5); Max greys out when unaffordable. Pass.
- New run: 7,500 steps from floor 1 to floor 10. No red boxes or JS errors.
- Felt right: the hint's timing (not on a walk that pushed deeper, there once the run stalled at floors 23-24 with blackouts), and the points plus Legacy levels make the choice easy to judge.
- Off: a card that adds up several walks can say "Cleared 81 floors, reaching floor 24" next to "No new deepest floor in 5,833 steps" (both true, reads a little contradictory). Head Start at its last level still shows a grey "Max" (could hide it or say "Maxed"). The first 1,500 steps of a new run cleared only 3 floors; tapping Spend all gold straight after prestige helps.

Sam signed off on 2026-12-16 after two fixes from this note: the hint now says "your last N steps" and names the run's best floor, and a maxed Head Start shows no Max button.
