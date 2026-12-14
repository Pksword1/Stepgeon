# Sweep: iteration 7 head starts

## Before (main be6cb00, 5 seeds)

```
== live
  3500: first10 d6.6 cycle2 5.6d cycle3 3.6d prestiges 6.4 blackout d3.0 deepest 20 reward 1.00 week1 items 16.2 (opens with an item 0.58) chests 10.0 sold 26.4 crafted 3.4 set 2pc/3pc 0.41/0.05
  7000: first10 d3.8 cycle2 3.0d cycle3 1.4d prestiges 5.6 blackout d2.0 deepest 82 reward 1.00 week1 items 29.8 (opens with an item 0.82) chests 23.0 sold 81.6 crafted 6.0 set 2pc/3pc 0.51/0.10
  12000: first10 d3.0 cycle2 1.2d cycle3 1.0d prestiges 6.0 blackout d1.4 deepest 125 reward 1.00 week1 items 58.2 (opens with an item 0.85) chests 73.6 sold 301.4 crafted 10.2 set 2pc/3pc 0.65/0.14
  -- 90 days (targets for 7,000 steps unless noted; ✓/✗ = meets the pacing spec)
  3500: gap 19d (5-19)  (baseline, vs 10) depth/run 6.11✓ climb 2.14d  dead 19%  walkback d30/60/90 2498/1749/1818  enemy1 47/1/1 steps
  7000: gap 6d (4-6)✓ depth/run 14.06✓ climb 1.63d✓ dead 30%✓ walkback d30/60/90 1451/2764/2846✗ enemy1 1/1/0 steps
  12000: gap 7d (5-7)  depth/run 16.29  climb 1.15d  dead 38%  walkback d30/60/90 1841/2671/3742  enemy1 1/0/0 steps
  every stat (7000, first10): cheapest d3.8, no-attack d5.0 (1.32x)✓, no-hp d5.0 (1.32x)✓, no-speed d7.2 (1.89x)✓
  armor reach (Epic sets): widest +2 (floor 1, armor 1, blocks to 3)✓; floor 10 blocks to 8, floor 20 blocks to 14, floor 30 blocks to 21, floor 40 blocks to 23
```

## Prototype (Head Start 2 / 4 / 8 points, Wooden kit, paid out on buy and on every prestige; 5 seeds)

```
== live
  3500: first10 d6.6 cycle2 5.6d cycle3 3.8d prestiges 5.8 blackout d3.0 deepest 23 reward 1.00 week1 items 16.2 (opens with an item 0.58) chests 10.0 sold 26.4 crafted 3.4 set 2pc/3pc 0.41/0.05
  7000: first10 d3.8 cycle2 3.2d cycle3 1.6d prestiges 6.2 blackout d2.0 deepest 80 reward 1.00 week1 items 29.8 (opens with an item 0.82) chests 23.0 sold 81.6 crafted 6.0 set 2pc/3pc 0.51/0.10
  12000: first10 d3.0 cycle2 1.0d cycle3 1.2d prestiges 6.2 blackout d1.4 deepest 129 reward 1.00 week1 items 57.8 (opens with an item 0.85) chests 73.8 sold 300.6 crafted 10.4 set 2pc/3pc 0.67/0.14
  -- 90 days (targets for 7,000 steps unless noted; ✓/✗ = meets the pacing spec)
  3500: gap 13d (5-13)  (baseline, vs 10) depth/run 7.62✓ climb 2.42d  dead 20%  walkback d30/60/90 3019/2280/1696  enemy1 32/1/1 steps
  7000: gap 7d (5-7)✓ depth/run 12.86✓ climb 1.67d✓ dead 29%✓ walkback d30/60/90 1963/2858/3419✗ enemy1 1/1/0 steps
  12000: gap 12d (5-12)  depth/run 15.38  climb 1.01d  dead 36%  walkback d30/60/90 2061/3338/3952  enemy1 1/0/0 steps
  every stat (7000, first10): cheapest d3.8, no-attack d5.0 (1.32x)✓, no-hp d5.0 (1.32x)✓, no-speed d7.2 (1.89x)✓
  armor reach (Epic sets): widest +2 (floor 1, armor 1, blocks to 3)✓; floor 10 blocks to 8, floor 20 blocks to 14, floor 30 blocks to 21, floor 40 blocks to 23
```

## After (as built, 5 seeds plus the new 20-seed second-climb line)

```
== live
  3500: first10 d6.6 cycle2 5.6d cycle3 3.8d prestiges 5.8 blackout d3.0 deepest 23 reward 1.00 week1 items 16.2 (opens with an item 0.58) chests 10.0 sold 26.4 crafted 3.4 set 2pc/3pc 0.41/0.05
  7000: first10 d3.8 cycle2 3.2d cycle3 1.6d prestiges 6.2 blackout d2.0 deepest 80 reward 1.00 week1 items 29.8 (opens with an item 0.82) chests 23.0 sold 81.6 crafted 6.0 set 2pc/3pc 0.51/0.10
  12000: first10 d3.0 cycle2 1.0d cycle3 1.2d prestiges 6.2 blackout d1.4 deepest 129 reward 1.00 week1 items 57.8 (opens with an item 0.85) chests 73.8 sold 300.6 crafted 10.4 set 2pc/3pc 0.67/0.14
  second climb (7000, 20 seeds): first10 d3.90 cycle2 2.45d ratio 0.63✓
  -- 90 days (targets for 7,000 steps unless noted; ✓/✗ = meets the pacing spec)
  3500: gap 13d (5-13)  (baseline, vs 10) depth/run 7.62✓ climb 2.42d  dead 20%  walkback d30/60/90 3019/2280/1696  enemy1 32/1/1 steps
  7000: gap 7d (5-7)✓ depth/run 12.86✓ climb 1.67d✓ dead 29%✓ walkback d30/60/90 1963/2858/3419✗ enemy1 1/1/0 steps
  12000: gap 12d (5-12)  depth/run 15.38  climb 1.01d  dead 36%  walkback d30/60/90 2061/3338/3952  enemy1 1/0/0 steps
  every stat (7000, first10): cheapest d3.8, no-attack d5.0 (1.32x)✓, no-hp d5.0 (1.32x)✓, no-speed d7.2 (1.89x)✓
  armor reach (Epic sets): widest +2 (floor 1, armor 1, blocks to 3)✓; floor 10 blocks to 8, floor 20 blocks to 14, floor 30 blocks to 21, floor 40 blocks to 23
```

Same as the prototype. First floor 10, first blackout, every-stat ratios and armor reach are unchanged (no prestige before them). Second climb over 20 seeds 0.60 → 0.63 (in target). Climb-back 1.63 → 1.67 days, dead steps 30% → 29%, 7,000-step gap 6 → 7 days (at the limit, varies with seeds), depth per run 14.1 → 12.9. The 3,500-step gap fell from 19 to 13 days. Walk-back stays a known miss.

## Second climb over 20 seeds (45 days, cycle2 / first10)

| Variant | 3,500 | 7,000 | 12,000 |
| --- | --- | --- | --- |
| main | 0.77 | 0.60 | 0.47 |
| Wooden kit, free | 0.67 | 0.58 | 0.43 |
| Wooden kit, 1 / 2 / 4 | 0.73 | 0.62 | 0.43 |
| Wooden kit, 2 / 3 / 5 | 0.77 | 0.63 | 0.45 |
| Wooden kit, 3 / 6 / 12 | 0.77 | 0.62 | 0.47 |
| Copper kit, free | 0.73 | 0.58 | 0.47 |
| Bronze kit, free | 0.64 | 0.55 | 0.41 |
| Wooden kit, then a tier a level up to tier 6 (2 / 4 / 8 / 13 / 21 / 34 / 55 / 89) | 0.77 | 0.63 | 0.45 |
| Starting gold instead: 100 a level (2 / 4 / 8) | 0.77 | 0.50 | 0.36 |
| Starting gold instead: 400 a level (2 / 4 / 8) | 0.77 | 0.44 | 0.36 |

Gear head starts barely move the second climb: drops replace starter gear within a few floors, and gold upgrades are what the climb waits on. Starting gold moves it a lot. The 5-seed sweep's cycle2 swings between 3.0 and 3.2 days (0.79-0.84) with no real change because cycles are whole days.
