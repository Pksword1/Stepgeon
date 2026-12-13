# Sweep before and after

`npm run sweep`, 5 seeds, live balance. Main = a05959d, after = this branch.

## 45 days (existing targets): identical

Main and this branch print exactly the same lines (checked with `diff`):

```
  3500: first10 d10.2 cycle2 6.0d cycle3 5.4d prestiges 5.8 blackout d1.4 deepest 12 reward 1.00
  7000: first10 d5.4 cycle2 3.2d cycle3 2.8d prestiges 6.6 blackout d1.2 deepest 19 reward 1.00
  12000: first10 d3.8 cycle2 2.4d cycle3 1.8d prestiges 6.6 blackout d1.0 deepest 25 reward 1.00
```

All four existing targets still hold: reward 1.00, 7k first blackout day 1.2, first floor 10 on day 5.4 (7k) and 10.2 (3.5k), cycle2/first10 = 0.59.

## 90 days (new targets): today's baseline

```
  3500: gap 33d (15-33)✗ depth/run 0.42✗ climb 1.16d  dead 36%  walkback d30/60/90 2753/1719/2056  enemy1 86/88/52 steps
  7000: gap 21d (11-21)✗ depth/run 1.03✓ climb 0.43d✗ dead 51%✗ walkback d30/60/90 2742/1888/1767✗ enemy1 47/36/14 steps
  12000: gap 23d (12-23)  depth/run 1.75  climb 0.21d  dead 60%  walkback d30/60/90 2205/1630/1274  enemy1 26/14/9 steps
  spread 3500/12000: first10 10.2/3.8d = 2.68x, floor15 70.8/13.2d = 5.36x✗
  every stat (7000, first10): cheapest d5.4, no-attack d22.6 (4.19x)✓, no-hp d>91.0 (16.85x)✓, no-speed d6.8 (1.26x)✓
```

| # | Target | Main today | Meets it? |
| --- | --- | --- | --- |
| 1 | Record gap after day 14: 7k <= 7 days, 3.5k <= 10 | 7k 11-21 days, 3.5k 15-33 | No (baseline only until iteration 3) |
| 2 | Depth per run: 7k >= 1 floor, 3.5k >= 0.7 | 7k 1.03, 3.5k 0.42 | 7k just; 3.5k no |
| 3 | Shortest climb back by day 60 >= 1 day of steps (7k) | 0.43 days (about 3,000 steps), reached by about day 40 | No |
| 4 | Dead-step share (7k, 90 days) <= 40% | 51% | No |
| 5 | Walk back on day 60 <= 1,000 steps, day 90 < day 30 (7k) | 1,888; 1,767 < 2,742 | Half: falls over time, but too long |
| 6 | Never buying a stat makes first floor 10 >= 20% later | Attack 4.2x, HP never, Speed 1.26x | Yes (Speed only just) |
| 7 | 3.5k vs 12k days per milestone <= 3x | first floor 10 2.7x, floor 15 5.4x | No (floor 15) |

Notes on how these compare with the research doc: dead share (51%), first-enemy distance (47 → 14 steps) and walk-back (about 1,800 on day 60) match it. Climb-back is stricter here than the research's "1.0 to 1.4 days by runs 6 to 10": it counts steps rather than whole calendar days, and takes the shortest climb of the worst seed. Depth per run is (last run − first run) / (runs − 1) over 90 days, so it is a little lower than the research's 45-day figure (1.2 and 0.5).

Main misses targets 1, 2 (3.5k), 3, 4, 5 and 7. They are fixed in later iterations (1: floor and Speed growth retune; 3: run-wide prestige multipliers), not in this change.
