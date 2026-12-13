# Sweep before and after

`npm run sweep`, 5 seeds. Before = main at 7b2f513. After = this branch (swing timers, Rat/Goblin/Ogre line-ups, floors 900 units +20%, Speed +29%, prestige base 4).

Floor 1 is 900 units, not the 850 in the proposal: with 850 the 3,500-step walker reached floor 10 on day 9.8, just short of the 10-14 target. 900 puts it on day 10.2 and keeps every other target the proposal passed (task 3.1 allows this fine-tune).

## Before (main)

```
  3500: first10 d10.2 cycle2 6.0d cycle3 5.4d prestiges 5.8 blackout d1.4 deepest 12 reward 1.00
  7000: first10 d5.4 cycle2 3.2d cycle3 2.8d prestiges 6.6 blackout d1.2 deepest 19 reward 1.00
  12000: first10 d3.8 cycle2 2.4d cycle3 1.8d prestiges 6.6 blackout d1.0 deepest 25 reward 1.00
  -- 90 days (targets for 7,000 steps unless noted; ✓/✗ = meets the pacing spec)
  3500: gap 33d (15-33)✗ depth/run 0.42✗ climb 1.16d  dead 36%  walkback d30/60/90 2753/1719/2056  enemy1 86/88/52 steps
  7000: gap 21d (11-21)✗ depth/run 1.03✓ climb 0.43d✗ dead 51%✗ walkback d30/60/90 2742/1888/1767✗ enemy1 47/36/14 steps
  12000: gap 23d (12-23)  depth/run 1.75  climb 0.21d  dead 60%  walkback d30/60/90 2205/1630/1274  enemy1 26/14/9 steps
  spread 3500/12000: first10 10.2/3.8d = 2.68x, floor15 70.8/13.2d = 5.36x✗
  every stat (7000, first10): cheapest d5.4, no-attack d22.6 (4.19x)✓, no-hp d>91.0 (16.85x)✓, no-speed d6.8 (1.26x)✓
```

## After

```
  3500: first10 d10.2 cycle2 7.0d cycle3 5.6d prestiges 5.4 blackout d3.2 deepest 14 reward 1.00
  7000: first10 d5.4 cycle2 3.6d cycle3 2.6d prestiges 5.8 blackout d2.0 deepest 26 reward 1.00
  12000: first10 d4.0 cycle2 2.2d cycle3 1.6d prestiges 6.0 blackout d1.4 deepest 34 reward 1.00
  -- 90 days (targets for 7,000 steps unless noted; ✓/✗ = meets the pacing spec)
  3500: gap 41d (13-41)✗ depth/run 0.96✓ climb 1.87d  dead 20%  walkback d30/60/90 3572/2060/2545  enemy1 76/33/14 steps
  7000: gap 31d (21-31)✗ depth/run 2.09✓ climb 0.55d✗ dead 34%✓ walkback d30/60/90 1436/974/634✓ enemy1 6/5/1 steps
  12000: gap 38d (15-38)  depth/run 2.35  climb 0.21d  dead 43%  walkback d30/60/90 741/577/413  enemy1 1/2/1 steps
  spread 3500/12000: first10 10.2/4.0d = 2.55x, floor15 47.2/11.6d = 4.07x✗
  every stat (7000, first10): cheapest d5.4, no-attack d11.2 (2.07x)✓, no-hp d10.4 (1.93x)✓, no-speed d12.8 (2.37x)✓
```

## Targets

| Target | Goal | Main | After | Moves? |
| --- | --- | --- | --- | --- |
| Every walk pays off | reward 1.00 | 1.00 | 1.00 | holds |
| First blackout (7k) | day 1-2.9 | 1.2 | 2.0 | holds, later |
| First floor 10 (7k / 3.5k) | day 4-7 / 10-14 | 5.4 / 10.2 | 5.4 / 10.2 | holds |
| Second climb / first (7k) | 0.5-0.7 | 0.59 | 0.67 | holds |
| 1. Record gap after day 14 | ≤ 7 days (baseline) | 21 | 31 | worse; baseline only until iteration 3 |
| 2. Depth per run (7k / 3.5k) | ≥ 1 / ≥ 0.7 | 1.03 / 0.42 | 2.09 / 0.96 | now passes |
| 3. Shortest climb back by day 60 | ≥ 1 day | 0.43 | 0.55 | better, still misses |
| 4. Dead-step share (7k) | ≤ 40% | 51% | 34% | now passes |
| 5. Walk back day 30/60/90 (7k) | d60 ≤ 1,000, d90 < d30 | 2,742 / 1,888 / 1,767 | 1,436 / 974 / 634 | now passes |
| 6. Skipping a stat (7k first floor 10) | ≥ 1.2× | Atk 4.2×, HP never, Spd 1.26× | Atk 2.1×, HP 1.9×, Spd 2.4× | holds, Speed now matters much more |
| 7. Walker spread 3.5k / 12k | ≤ 3× | 5.4× (floor 15) | 4.1× (floor 15) | better, still misses |

Floor 1's first enemy is 6 steps away on day 30 and 1 step by day 90 for the 7k walker (was 47 and 14).

Still missing: record gap, climb back and walker spread, as on main. They are planned for iteration 3 (run-wide prestige multipliers) and iteration 7 (head starts). The longer record gap comes from deeper runs: each run now ends about 2 floors deeper, so new lifetime records cluster in the first runs and the "prestige after one stalled day" sim rule then grinds runs that end below the record.
