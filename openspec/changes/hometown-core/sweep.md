# Sweep numbers

## As built

`npm run sweep` on the finished code. The marks use this change's targets, and they all pass for the 7,000-step walker. Tightest: dead steps (38% of 40%), never buying HP (1.15 of 1.15), second climb (0.68 of 0.7) and depth per run (1.03 of 1).

```
== live (prestige on the hint: 5,000 steps with no new deepest floor)
  3500: first10 d6.6 cycle2 5.0d cycle3 2.8d prestiges 5.0 blackout d3.0 deepest 19 reward 1.00 week1 items 17.4 (opens with an item 0.68) chests 9.4 sold 22.0 crafted 1.8 set 2pc/3pc 0.43/0.09
  7000: first10 d3.6 cycle2 2.8d cycle3 1.4d prestiges 9.8 blackout d2.0 deepest 28 reward 1.00 week1 items 30.6 (opens with an item 0.81) chests 19.2 sold 49.2 crafted 2.8 set 2pc/3pc 0.45/0.17
  12000: first10 d2.8 cycle2 1.8d cycle3 1.2d prestiges 15.4 blackout d1.4 deepest 32 reward 1.00 week1 items 56.6 (opens with an item 0.92) chests 45.6 sold 130.2 crafted 7.2 set 2pc/3pc 0.61/0.13
  3500 biomes: Fungal Caves d7.2, Sunken Crypt d41.0 (1/5)
  7000 biomes: Fungal Caves d4.2, Sunken Crypt d29.0
  12000 biomes: Fungal Caves d3.0, Sunken Crypt d20.6, Magma Deep d38.6
  second climb (7000, 20 seeds): first10 d3.55 cycle2 2.40d ratio 0.68✓
  -- 90 days (targets for 7,000 steps unless noted; ✓/✗ = meets the pacing spec)
  3500: gap 14d (8-14)  (baseline) depth/run 1.89✓ climb 3.48d  dead 33%  walkback d30/60/90 2368/649/500  enemy1 18/8/1 steps
        town: farm d1.4, stove d2.8, plot 2 d4.4, plot 3 d9.8; potions drunk 200, running 96% of steps, Homestones left 731
        logbook creatures/places/items: d7 2.0/3.0/19.2, d30 5.8/6.0/47.8, d45 6.0/6.0/67.4, d90 9.4/9.0/109.0✓
  7000: gap 18d (12-18)  (judged over 20 seeds below) depth/run 1.03✓ climb 1.22d✓ dead 38%✓ walkback d30/60/90 1084/618/242✓ enemy1 13/15/23 steps
        town: farm d1.0, stove d1.4, plot 2 d3.0, plot 3 d5.2; potions drunk 406, running 95% of steps, Homestones left 1636
        logbook creatures/places/items: d7 2.6/3.6/26.6, d30 6.6/6.0/78.6, d45 9.0/8.6/107.4, d90 11.8/11.0/136.0✓
  12000: gap 40d (16-40)  depth/run 0.74  climb 0.46d  dead 40%  walkback d30/60/90 525/697/290  enemy1 21/1/21 steps
        town: farm d1.0, stove d1.4, plot 2 d2.0, plot 3 d3.4; potions drunk 622, running 90% of steps, Homestones left 2844
        logbook creatures/places/items: d7 3.8/5.6/36.4, d30 9.0/8.4/101.8, d45 11.0/9.2/121.8, d90 12.0/12.0/146.0 
  record gap (7000, 20 seeds): 20/20 seeds at 24 days or less, mean 15.95, worst 23✓
  depth (7000, 20 seeds): day 30 floor 21.8✓, day 90 floor 35.9✓
  every stat (7000, first10, 20 seeds): cheapest d3.5, no-attack d4.3 (1.21x)✓, no-hp d4.1 (1.15x)✓, no-speed d7.8 (2.18x)✓
  armor reach (Epic sets): widest +2 (floor 1, armor 1, blocks to 3)✓; floor 10 blocks to 8, floor 20 blocks to 12, floor 30 blocks to 15, floor 40 blocks to 17
```

# Prototype numbers, from the proposal

From the prototype in the project files (`hometown-core/prototype.patch`), on main at 38ec4a1. The real code is measured again when it is built. The ✓ and ✗ marks use the targets from before this change.

## 20 seeds, 7,000 steps, 90 days

"Gap" is the longest wait in days for a new lifetime record from day 15 on; "18th" is the 18th of 20 seeds. Skip ratios are never Attack / never HP / never Speed.

| Variant | Floor on day 7 / 30 / 60 / 90 | Gap mean / 18th / worst | Dead steps | First floor 10 | Skip ratios |
| --- | --- | --- | --- | --- | --- |
| Main today | 12.9 / 44.8 / 133.1 / 181.5 | 5.4 / 7 / 10 | 25% | 3.85 | 1.31 / 1.26 / 1.78 |
| Town only, no tougher floors (Attack potion +30%) | 13.5 / 60.2 / 146.3 / 189.6 | 4.8 / 5 / 7 | 26% | 3.60 | 1.21 / 1.13 / 2.11 |
| Tougher floors 15%, no town | 12.2 / 18.8 / 29.2 / 33.6 | 14.7 / 19 / 23 | 34% | 3.85 | 1.31 / 1.26 / 1.78 |
| Both, 8% (+30%) | 12.5 / 29.5 / 49.0 / 55.0 | 16.9 / 22 / 26 | 41% | 3.60 | 1.21 / 1.13 / 2.11 |
| Both, 15% (+30%) | 12.3 / 22.1 / 32.6 / 36.0 | 18.8 / 27 / 31 | 39% | 3.60 | 1.21 / 1.13 / 2.11 |
| **Both, 15% (+20%), proposed** | 12.3 / 21.9 / 32.1 / 35.6 | 16.9 / 22 / 27 | 39% | 3.60 | 1.26 / 1.18 / 2.15 |
| Both, the lab's 25% (+30%) | 12.1 / 17.9 / 23.4 / 26.8 | 18.9 / 22 / 29 | 34% | 3.60 | 1.21 / 1.13 / 2.11 |

One year of the proposal (2 seeds at 7,000 steps, 1 each at 3,500 and 12,000) ends on floors 46 to 47, 43 and 50.

## Full sweep before

```
== now (prestige on the hint: 5,000 steps with no new deepest floor)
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

## Full sweep with the proposal

```
== core (prestige on the hint: 5,000 steps with no new deepest floor)
  3500: first10 d6.6 cycle2 3.4d cycle3 2.8d prestiges 5.0 blackout d3.0 deepest 20 reward 1.00 week1 items 18.4 (opens with an item 0.64) chests 9.8 sold 20.8 crafted 1.8 set 2pc/3pc 0.43/0.11
  7000: first10 d3.8 cycle2 2.8d cycle3 1.6d prestiges 9.2 blackout d2.0 deepest 29 reward 1.00 week1 items 34.0 (opens with an item 0.79) chests 20.2 sold 43.0 crafted 3.2 set 2pc/3pc 0.47/0.13
  12000: first10 d2.8 cycle2 2.0d cycle3 1.2d prestiges 15.4 blackout d1.4 deepest 32 reward 1.00 week1 items 53.8 (opens with an item 0.92) chests 38.8 sold 98.8 crafted 6.6 set 2pc/3pc 0.56/0.13
  3500 biomes: Fungal Caves d7.0, Sunken Crypt d45.0 (2/5)
  7000 biomes: Fungal Caves d4.2, Sunken Crypt d28.8
  12000 biomes: Fungal Caves d3.0, Sunken Crypt d20.0, Magma Deep d37.8 (4/5)
  second climb (7000, 20 seeds): first10 d3.60 cycle2 2.25d ratio 0.63✓
  -- 90 days (targets for 7,000 steps unless noted; ✓/✗ = meets the pacing spec)
  3500: gap 18d (9-18)  (baseline, vs 10) depth/run 1.85✓ climb 2.45d  dead 32%  walkback d30/60/90 1553/1033/606  enemy1 24/2/2 steps
        logbook creatures/places/items: d7 2.0/3.0/20.2, d30 5.4/5.8/46.8, d45 6.0/6.0/70.4, d90 9.4/9.0/115.8✓
  7000: gap 22d (12-22)  (judged over 20 seeds below) depth/run 1.16✓ climb 1.31d✓ dead 40%✓ walkback d30/60/90 1456/615/477✓ enemy1 6/1/12 steps
        logbook creatures/places/items: d7 2.8/3.8/27.2, d30 6.6/6.0/77.8, d45 9.0/9.0/107.4, d90 12.0/10.8/137.4✓
  12000: gap 27d (15-27)  depth/run 0.79  climb 0.51d  dead 40%  walkback d30/60/90 572/564/389  enemy1 18/1/11 steps
        logbook creatures/places/items: d7 3.6/5.8/34.6, d30 9.0/8.2/102.8, d45 9.8/9.0/119.4, d90 12.0/12.0/146.0 
  record gap (7000, 20 seeds): 0/20 seeds at 7 days or less, mean 16.85, worst 27✗
  every stat (7000, first10): cheapest d3.8, no-attack d4.4 (1.16x)✗, no-hp d4.6 (1.21x)✓, no-speed d7.6 (2.00x)✓
  armor reach (Epic sets): widest +2 (floor 1, armor 1, blocks to 3)✓; floor 10 blocks to 8, floor 20 blocks to 12, floor 30 blocks to 15, floor 40 blocks to 17
```
