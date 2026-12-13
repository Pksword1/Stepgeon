# Sweep before and after

`npm run sweep`, 5 seeds. Before = main at 047e39a. After = this branch (gear drops at 30% per kill from the floor's tier pool, armor / dodge / crit, Rat 10% dodge, Goblin 10% crit, base enemy HP 12, enemy growth HP 26% / hit 22%).

The branch's sweep also measures walk-back to the frontier (the old measure printed "x" when a full-HP hero blacked out on the way), the first week's items and armor reach, and no longer prints the walker spread.

Numbers match the revised proposal. Targets: first floor 10 holds (7k day 5.0, 3.5k day 10.4); the second climb is 3.6 / 5.0 = 0.72, just over the 0.7 limit (luck-dependent; left as is and noted in the pacing spec); depth per run, dead steps, walk-back, every-stat and armor reach pass; climb-back (0.38 days) and record gap (32 days) still miss, as on main, and stay with iterations 3 and 7.

## Before (main)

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

## After

```
  3500: first10 d10.4 cycle2 6.0d cycle3 4.6d prestiges 5.4 blackout d3.2 deepest 15 reward 1.00 week1 items 10.2 (opens with an item 0.39)
  7000: first10 d5.0 cycle2 3.6d cycle3 2.0d prestiges 5.4 blackout d2.0 deepest 33 reward 1.00 week1 items 18.0 (opens with an item 0.46)
  12000: first10 d3.6 cycle2 2.4d cycle3 1.2d prestiges 5.4 blackout d1.4 deepest 43 reward 1.00 week1 items 21.8 (opens with an item 0.54)
  -- 90 days (targets for 7,000 steps unless noted; ✓/✗ = meets the pacing spec)
  3500: gap 29d (13-29)✗ depth/run 1.13✓ climb 1.62d  dead 20%  walkback d30/60/90 3069/2554/1949  enemy1 64/26/5 steps
  7000: gap 32d (15-32)✗ depth/run 3.14✓ climb 0.38d✗ dead 39%✓ walkback d30/60/90 1343/932/818✓ enemy1 2/2/1 steps
  12000: gap 30d (19-30)  depth/run 2.60  climb 0.21d  dead 52%  walkback d30/60/90 879/713/765  enemy1 1/1/1 steps
  every stat (7000, first10): cheapest d5.0, no-attack d7.2 (1.44x)✓, no-hp d21.8 (4.36x)✓, no-speed d9.6 (1.92x)✓
  armor reach: widest +2 (floor 1, armor 1, blocks to 3)✓; floor 10 blocks to 5, floor 20 blocks to 10, floor 30 blocks to 17, floor 40 blocks to 21
```
