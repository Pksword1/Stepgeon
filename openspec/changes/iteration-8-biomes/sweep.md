# Sweep: iteration 8 biomes

## Before (main a7405ad, 5 seeds plus the 20-seed second-climb line)

Same code as the iteration 7 "After" block (no gameplay change since):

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
  armor reach (Epic sets): widest +2 (floor 1, armor 1, blocks to 3)✓; floor 10 blocks to 8, floor 20 blocks to 13, floor 30 blocks to 21, floor 40 blocks to 23
```

(The before line reproduces exactly with this build and a single Cellar biome covering every floor.)

## After (as built)

```
== live
  3500: first10 d6.6 cycle2 5.2d cycle3 3.4d prestiges 6.8 blackout d3.0 deepest 19 reward 1.00 week1 items 16.2 (opens with an item 0.55) chests 9.8 sold 25.2 crafted 3.4 set 2pc/3pc 0.41/0.05
  7000: first10 d3.8 cycle2 2.4d cycle3 1.6d prestiges 5.4 blackout d2.0 deepest 77 reward 1.00 week1 items 29.4 (opens with an item 0.77) chests 28.0 sold 88.0 crafted 6.2 set 2pc/3pc 0.57/0.07
  12000: first10 d3.0 cycle2 1.2d cycle3 1.0d prestiges 6.2 blackout d1.4 deepest 114 reward 1.00 week1 items 48.4 (opens with an item 0.85) chests 69.6 sold 257.8 crafted 9.6 set 2pc/3pc 0.66/0.15
  3500 biomes: Fungal Caves d8.6, Sunken Crypt d41.0 (2/5)
  7000 biomes: Fungal Caves d4.2, Sunken Crypt d16.6, Magma Deep d26.8, The Abyss d30.6, Cellar II d35.2, Fungal Caves II d40.0, Sunken Crypt II d41.8 (4/5), Magma Deep II d44.0 (2/5)
  12000 biomes: Fungal Caves d3.0, Sunken Crypt d11.0, Magma Deep d17.0, The Abyss d21.8, Cellar II d25.2, Fungal Caves II d28.2, Sunken Crypt II d31.8, Magma Deep II d34.2, The Abyss II d37.0, Cellar III d41.8, Fungal Caves III d42.0 (2/5), Sunken Crypt III d45.0 (1/5)
  second climb (7000, 20 seeds): first10 d3.90 cycle2 2.25d ratio 0.58✓
  -- 90 days (targets for 7,000 steps unless noted; ✓/✗ = meets the pacing spec)
  3500: gap 28d (10-28)  (baseline, vs 10) depth/run 4.94✓ climb 2.16d  dead 20%  walkback d30/60/90 3026/2507/1938  enemy1 25/3/2 steps
  7000: gap 6d (4-6)✓ depth/run 12.61✓ climb 1.50d✓ dead 32%✓ walkback d30/60/90 1732/2176/3028✗ enemy1 1/1/0 steps
  12000: gap 10d (5-10)  depth/run 14.90  climb 1.09d  dead 39%  walkback d30/60/90 1525/2208/3046  enemy1 1/1/0 steps
  every stat (7000, first10): cheapest d3.8, no-attack d5.0 (1.32x)✓, no-hp d5.0 (1.32x)✓, no-speed d7.2 (1.89x)✓
  armor reach (Epic sets): widest +2 (floor 1, armor 1, blocks to 3)✓; floor 10 blocks to 8, floor 20 blocks to 13, floor 30 blocks to 21, floor 40 blocks to 23
```

All targets hold. First floor 10, first blackout, every-stat ratios and armor reach are unchanged (the Cellar is untouched). 7,000 steps: second climb 0.63 → 0.58 (20 seeds, ✓), gap 7 → 6 days, depth per run 12.9 → 12.6, climb-back 1.67 → 1.50 days, dead steps 29% → 32%, deepest by day 45 80 → 77. The 3,500-step record gap (baseline only) 13 → 28 days on the worst seed. Walk-back stays the known miss.

## Biome days are mostly the game's pace, not the new enemies

The same build with the Cellar's Rat, Goblin and Ogre in all five biomes (only line-ups restarting every 10 floors) reaches the biomes on nearly the same days, so the new enemies cost little:

```
  3500 biomes: F d8.6, S d34.0 (2/5)
  7000 biomes: F d4.2, S d17.4, M d27.4, A d31.4, C II d36.4, F II d40.4, S II d42.8 (4/5), M II d43.0 (1/5)
  12000 biomes: F d3.0, S d10.6, M d16.4, A d21.0, C II d24.8, F II d27.2, S II d30.4, M II d33.0, A II d35.6, C III d38.4, F III d41.3 (4/5), S III d42.7 (3/5), M III d45.0 (1/5)
```

A 7,000-step walker spends about 12 days in the Fungal Caves (floors 11-20) before the Crypt, then a new biome every 4-10 days. A 3,500-step walker sees the Caves on day 9 and, on most seeds, nothing past them in 45 days.
