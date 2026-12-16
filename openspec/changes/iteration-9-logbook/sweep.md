# Sweep: iteration 9 logbook

`npm run sweep` on 2026-12-16. Before = main at 4aa840f. After = this change as built (same numbers as the proposal's prototype; the sweep now prints 20-seed record-gap and logbook-target marks).

## Before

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

## After

```

== live (prestige on the hint: 5,000 steps with no new deepest floor)
  3500: first10 d6.6 cycle2 3.8d cycle3 2.6d prestiges 3.8 blackout d3.0 deepest 33 reward 1.00 week1 items 16.2 (opens with an item 0.55) chests 10.4 sold 26.4 crafted 3.6 set 2pc/3pc 0.41/0.05
  7000: first10 d3.8 cycle2 2.2d cycle3 1.6d prestiges 8.0 blackout d2.0 deepest 94 reward 1.00 week1 items 31.0 (opens with an item 0.79) chests 23.6 sold 62.2 crafted 5.6 set 2pc/3pc 0.51/0.08
  12000: first10 d2.8 cycle2 1.4d cycle3 1.2d prestiges 12.6 blackout d1.4 deepest 138 reward 1.00 week1 items 58.2 (opens with an item 0.90) chests 45.2 sold 142.8 crafted 8.6 set 2pc/3pc 0.58/0.19
  3500 biomes: Fungal Caves d7.6, Sunken Crypt d31.2, Magma Deep d42.8 (4/5)
  7000 biomes: Fungal Caves d4.2, Sunken Crypt d17.8, Magma Deep d23.8, The Abyss d29.0, Cellar II d33.0, Fungal Caves II d34.8, Sunken Crypt II d38.4, Magma Deep II d40.2, The Abyss II d42.0 (3/5), Cellar III d45.0 (1/5)
  12000 biomes: Fungal Caves d3.0, Sunken Crypt d12.4, Magma Deep d17.4, The Abyss d20.8, Cellar II d23.2, Fungal Caves II d25.4, Sunken Crypt II d27.4, Magma Deep II d29.8, The Abyss II d32.2, Cellar III d33.8, Fungal Caves III d36.6, Sunken Crypt III d38.8, Magma Deep III d41.5 (4/5), The Abyss III d43.0 (1/5), Cellar IV d44.0 (1/5)
  second climb (7000, 20 seeds): first10 d3.85 cycle2 2.25d ratio 0.58✓
  -- 90 days (targets for 7,000 steps unless noted; ✓/✗ = meets the pacing spec)
  3500: gap 8d (5-8)  (baseline, vs 10) depth/run 11.28✓ climb 2.24d  dead 28%  walkback d30/60/90 1953/1283/963  enemy1 6/4/2 steps
        logbook creatures/places/items: d7 2.0/3.2/19.8, d30 5.6/6.0/54.4, d45 9.2/9.8/96.0, d90 15.0/15.0/143.8✓
  7000: gap 10d (4-10)  (judged over 20 seeds below) depth/run 11.23✓ climb 1.56d✓ dead 24%✓ walkback d30/60/90 1140/1454/1381✗ enemy1 2/1/1 steps
        logbook creatures/places/items: d7 3.0/4.0/29.2, d30 12.8/12.0/126.0, d45 15.0/15.0/142.2, d90 15.0/15.0/147.8✓
  12000: gap 14d (4-14)  depth/run 9.41  climb 0.82d  dead 21%  walkback d30/60/90 1242/2427/3562  enemy1 3/0/0 steps
        logbook creatures/places/items: d7 5.2/5.2/43.0, d30 15.0/15.0/141.6, d45 15.0/15.0/147.2, d90 15.0/15.0/149.2 
  record gap (7000, 20 seeds): 18/20 seeds at 7 days or less, mean 5.40, worst 10✓
  every stat (7000, first10): cheapest d3.8, no-attack d5.0 (1.32x)✓, no-hp d4.8 (1.26x)✓, no-speed d7.2 (1.89x)✓
  armor reach (Epic sets): widest +2 (floor 1, armor 1, blocks to 3)✓; floor 10 blocks to 8, floor 20 blocks to 13, floor 30 blocks to 21, floor 40 blocks to 23
```

## Record gap over 20 seeds (7,000 steps, 90 days)

```
main (logbook bonuses at 0, same dice): mean 4.85, max 8, seeds over 7: 1  (4,4,4,4,4,4,4,4,5,5,5,5,5,5,5,5,5,6,6,8)
prototype: mean 5.40 max 10 over7 2 4,4,4,4,5,5,5,5,5,5,5,5,5,5,5,6,6,7,8,10
```

## Variants measured and dropped (5 seeds)

- +1% Speed per place (with +1% Attack per creature, +0.2% gold per item; creature chances 2/4/10%): 7k gap 9d ✗, never-HP 1.15× ✗.
- Same at half the bonuses: gap 6d ✓ but never-HP 1.15× ✗.
- +2 chest points per place: gap 9d ✗, never-HP 1.05× ✗.
- +1 chest point per place with creature chances 2/4/10%: every target ✓ (gap 7d), but the 3,500-step walker writes no creature in week 1.
- Item entries without rarity (50): all written by day 30 (12k) to 45 (7k).
