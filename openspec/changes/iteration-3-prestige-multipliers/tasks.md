# Tasks

## 1. Legacy rule

- [x] 1.1 Balance: Legacy's Attack/HP factor (1.15), Speed factor (1.03, tuned from 1.05), cost base (5) and cost growth (1.6) as named numbers; Attack, max HP and Speed multiply by factor^level
- [x] 1.2 Legacy joins the permanent upgrades (buy, cost, HP top-up on buy, kept through prestige); tests for buying, compounding at level 10, not enough points, kept through prestige, HP top-up
- [x] 1.3 Save version 8 with the Legacy level; v7 (and older) saves load with Legacy at 0; tests

## 2. Shop

- [x] 2.1 Prestige shop row for Legacy: per-level effect and current total, cost
- [x] 2.2 Compact number formatting for points (and the prestige button's payout) from 10,000 up; tests

## 3. Pacing and playtest

- [x] 3.1 Sweep: 7,000-step record gap printed pass/fail, 3,500-step one as a baseline compared with 10 days
- [x] 3.2 Run `npm run sweep` (and `npm run simulate -- --mean 7000 --days 90` for detail); record before and after for 3.5k, 7k and 12k in `sweep.md`
- [x] 3.3 Confirm the pacing targets hold, or update the pacing spec in this change with the reason (climb back and walk-back: per Sam's answer to the proposal's open questions)
- [x] 3.4 Playtest in the Android emulator: a save with points buys Legacy, the hero card's Attack/HP/Speed jump by the right share, a prestige keeps it, a few walks' worth of steps credited
- [ ] 3.5 Playtest note in this file (what felt right, what felt off); Sam ticks the playtest
- [x] 3.6 `roadmap.md` (iteration 3 done) and `decisions.md` updated
- [x] 3.7 `npm run check` passes

## Playtest note (emulator, 2026-12-13)

Main at 73e704c, dev client already on the emulator (no rebuild), steps written with Health Connect Toolbox.

- Floor 10 reached from a floor-6 save; prestige offered +4 at floor 10 and +5 at floor 11, and needed two taps. Pass.
- After prestige the shop listed Might, Vigor, Stride, Greed and "Legacy · Lv 0, ×1.15 Attack and HP, ×1.03 Speed per level, forever · 5 points". Pass.
- Buying Legacy at 90 / 100 HP: HP 105 / 115, Attack 5 → 6 (5.75 rounded), Speed 1.00 → 1.03, points 5 → 0, row "now ×1.15 / ×1.03 · 8 points". Pass.
- Legacy level kept after a force-close and reopen (save v8). Pass.
- Feel: the second climb (13,499 steps: 10 floors cleared, 2 blackouts, gear drops back quickly) still felt like progress; one Legacy level is a small boost at first, as the sim expects.
- Off: the shop said "1 points" (fixed in the playtest PR); Legacy's ×1.15 can't be seen on a 5-Attack hero because Attack rounds; the Legacy row wraps to two lines on a phone-width screen.
