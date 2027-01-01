# Prototype numbers, from the proposal

A prototype on main at 6a14e0a, not the real code. 20 seeds, 90 days. Left out: Plunder, the sure Rare item and the boss's sure logbook entry. `npm run sweep` is run on the real code when it is built.

"Gap" is the longest wait in days for a new lifetime record after day 14, for the 18th of 20 seeds. "Tries" and "steps" are medians up to the first win, for the bosses on floors 10 / 20 / 30. "Days" is the median day floor 11 / 21 / 31 is reached minus the day for floor 10 / 20 / 30.

## Skill pairs, 7,000 steps, with the proposed bosses and 17%

| Skills | Day 30 / 90 | Tries | Steps, all tries | Days | Gap | Dead steps | Second climb |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Today (no bosses, no skills, 15%) | 21.8 / 35.9 | | | 1 / 1 / 1 | 19 | 39% | 0.69 |
| None equipped | 21.0 / 34.0 | 2 / 6 / 8 | 40 / 62 / 54 | 1 / 3 / 10 | 20 | 39% | 0.60 |
| **Power Strike, Brace** | 24.9 / 35.9 | 1 / 6 / 8 | 37 / 71 / 71 | 1 / 4 / 7 | 25 | 38% | 0.57 |
| Power Strike, Sunder | 23.7 / 35.5 | 1 / 5 / 7 | 37 / 52 / 43 | 1 / 4 / 7 | 26 | 39% | 0.60 |
| Power Strike, Stagger | 24.9 / 35.7 | 1 / 6 / 8 | 37 / 71 / 66 | 1 / 4 / 11 | 28 | 37% | 0.57 |
| Brace, Sunder | 24.3 / 36.0 | 1 / 6 / 8 | 39 / 60 / 53 | 1 / 3 / 6 | 26 | 39% | 0.56 |
| Sunder, Stagger | 23.9 / 35.8 | 1 / 5 / 7 | 37 / 52 / 47 | 1 / 4 / 7 | 24 | 37% | 0.60 |

A pair not learned yet is replaced by the skills known at that point. First floor 10 averages day 3.4 to 3.5 in every row.

## Other walkers, Power Strike and Brace

| Walker | Day 30 / 90 | First floor 10 | Tries | Gap |
| --- | --- | --- | --- | --- |
| 3,500 today | 16.1 / 30.1 | 6.5 | | 15 |
| 3,500 with this change | 18.3 / 31.4 | 5.5 | 2 / 6 / 6 | 18 |
| 12,000 today | 26.7 / 38.0 | 2.8 | | 33 |
| 12,000 with this change | 28.9 / 37.5 | 2.5 | 1 / 7 / 7 | 28 |

## What was tried

| Variant (Power Strike, Brace) | Day 30 / 90 | Tries | Days |
| --- | --- | --- | --- |
| Same bosses, no wounds kept | 23.1 / 34.9 | 1 / 15 / 31 | 1 / 8 / 18 |
| Bosses with double the hit and a third more HP, wounds kept | 23.6 / 35.0 | 3 / 9 / 13 | 4 / 5 / 13 |
| Proposed bosses, 16% | 26.1 / 36.7 | 1 / 5 / 7 | 1 / 3 / 8 |
| Proposed bosses, 18% | 24.2 / 34.3 | 1 / 5 / 7 | 1 / 2 / 8 |
