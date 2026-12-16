# Sweep: V2 gear on the hero

No rule change: `npm run sweep` on main (3772744) and on this branch print the same output, byte for byte (`diff` empty). The timeline's new "put on" entry is never saved and the sim does not read it.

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
