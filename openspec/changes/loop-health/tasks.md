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
- [ ] 4.4 Playtest in the Android emulator: a v12 save loads; walk past floor 10 until the hint shows on the card and the button; Spend all gold and Max after a prestige; a few walks' worth of steps
- [ ] 4.5 Playtest note in this file (what felt right, what felt off); Sam ticks the playtest
- [x] 4.6 `roadmap.md` and `decisions.md` updated (loop health done; prestige point retune measured and kept at 1.4)
- [x] 4.7 `npm run check` passes
