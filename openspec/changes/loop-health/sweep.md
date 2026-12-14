# Sweep: loop health

`npm run sweep` on 2026-12-14. Before = main at 2116e5c (prestige after a day with no new deepest floor). After = this change (prestige at the first open where the hint shows: 5,000 steps with no new deepest floor in the run).

## Before

```
== live
  3500: first10 d6.6 cycle2 5.2d cycle3 3.4d prestiges 6.8 blackout d3.0 deepest 19 reward 1.00 week1 items 16.2 (opens with an item 0.55) chests 9.8 sold 25.2 crafted 3.4 set 2pc/3pc 0.41/0.05
  7000: first10 d3.8 cycle2 2.4d cycle3 1.6d prestiges 5.4 blackout d2.0 deepest 77 reward 1.00 week1 items 29.4 (opens with an item 0.77) chests 28.0 sold 88.0 crafted 6.2 set 2pc/3pc 0.57/0.07
  12000: first10 d3.0 cycle2 1.2d cycle3 1.0d prestiges 6.2 blackout d1.4 deepest 114 reward 1.00 week1 items 48.4 (opens with an item 0.85) chests 69.6 sold 257.8 crafted 9.6 set 2pc/3pc 0.66/0.15
  second climb (7000, 20 seeds): first10 d3.90 cycle2 2.25d ratio 0.58✓
  -- 90 days (targets for 7,000 steps unless noted; ✓/✗ = meets the pacing spec)
  3500: gap 28d (10-28)  (baseline, vs 10) depth/run 4.94✓ climb 2.16d  dead 20%  walkback d30/60/90 3026/2507/1938  enemy1 25/3/2 steps
  7000: gap 6d (4-6)✓ depth/run 12.61✓ climb 1.50d✓ dead 32%✓ walkback d30/60/90 1732/2176/3028✗ enemy1 1/1/0 steps
  12000: gap 10d (5-10)  depth/run 14.90  climb 1.09d  dead 39%  walkback d30/60/90 1525/2208/3046  enemy1 1/1/0 steps
  every stat (7000, first10): cheapest d3.8, no-attack d5.0 (1.32x)✓, no-hp d5.0 (1.32x)✓, no-speed d7.2 (1.89x)✓
  armor reach (Epic sets): widest +2 (floor 1, armor 1, blocks to 3)✓; floor 10 blocks to 8, floor 20 blocks to 13, floor 30 blocks to 21, floor 40 blocks to 23
```

## After

```

== live (prestige on the hint: 5,000 steps with no new deepest floor)
  3500: first10 d6.6 cycle2 5.0d cycle3 2.6d prestiges 3.8 blackout d3.0 deepest 29 reward 1.00 week1 items 16.2 (opens with an item 0.55) chests 9.8 sold 25.2 crafted 3.4 set 2pc/3pc 0.41/0.05
  7000: first10 d3.8 cycle2 2.6d cycle3 1.8d prestiges 7.8 blackout d2.0 deepest 74 reward 1.00 week1 items 28.8 (opens with an item 0.75) chests 19.8 sold 57.8 crafted 5.4 set 2pc/3pc 0.52/0.06
  12000: first10 d3.0 cycle2 1.6d cycle3 1.2d prestiges 12.0 blackout d1.4 deepest 127 reward 1.00 week1 items 51.2 (opens with an item 0.88) chests 35.8 sold 104.0 crafted 8.4 set 2pc/3pc 0.55/0.17
  3500 biomes: Fungal Caves d7.6, Sunken Crypt d34.8, Magma Deep d43.0 (1/5)
  7000 biomes: Fungal Caves d4.2, Sunken Crypt d20.2, Magma Deep d27.4, The Abyss d32.2, Cellar II d35.4, Fungal Caves II d39.8, Sunken Crypt II d43.8 (4/5), Magma Deep II d45.0 (1/5)
  12000 biomes: Fungal Caves d3.0, Sunken Crypt d13.2, Magma Deep d18.6, The Abyss d21.8, Cellar II d24.8, Fungal Caves II d26.8, Sunken Crypt II d29.8, Magma Deep II d31.6, The Abyss II d34.8, Cellar III d37.4, Fungal Caves III d40.2, Sunken Crypt III d43.8, Magma Deep III d45.0 (1/5)
  second climb (7000, 20 seeds): first10 d3.90 cycle2 2.55d ratio 0.65✓
  -- 90 days (targets for 7,000 steps unless noted; ✓/✗ = meets the pacing spec)
  3500: gap 12d (6-12)  (baseline, vs 10) depth/run 10.40✓ climb 2.95d  dead 27%  walkback d30/60/90 2291/1516/1292  enemy1 15/1/1 steps
  7000: gap 5d (4-5)✓ depth/run 9.92✓ climb 1.35d✓ dead 24%✓ walkback d30/60/90 1383/1799/1997✗ enemy1 2/1/1 steps
  12000: gap 12d (5-12)  depth/run 8.52  climb 0.73d  dead 19%  walkback d30/60/90 1040/2021/2499  enemy1 6/1/1 steps
  every stat (7000, first10): cheapest d3.8, no-attack d5.0 (1.32x)✓, no-hp d5.0 (1.32x)✓, no-speed d7.2 (1.89x)✓
  armor reach (Epic sets): widest +2 (floor 1, armor 1, blocks to 3)✓; floor 10 blocks to 8, floor 20 blocks to 13, floor 30 blocks to 21, floor 40 blocks to 23
```

## Reading

- Every 7,000-step target still passes except walk-back (known miss). Dead steps fall from 32% to 24%, record gap from 6 to 5 days, the walk-back on day 90 from 3,028 to 1,997 steps (still above day 30's 1,383).
- The 3,500-step walker gains most: longest gap 28 → 12 days, depth per run 4.9 → 10.4, deepest by day 45 19 → 29.
- First floor 10, first blackout and every first-week number before the first prestige are unchanged. Week-1 chests and sales fall for 7,000 and 12,000 steps because the first prestige comes sooner in week 1 (fresh runs on shallow floors).
- Second climb 0.65 over 20 seeds (target 0.5-0.7).

## Prestige point growth (measured, not changed)

With the hint, 7,000-step walker: 1.35 → deepest 51 by day 45, gap 12 days ✗; 1.3 → deepest 43, gap 13 days ✗. Without the hint, 1.35 / 1.33 / 1.3 / 1.2 → gap 9 / 12 / 12 / 34 days ✗. Kept at 1.4.
