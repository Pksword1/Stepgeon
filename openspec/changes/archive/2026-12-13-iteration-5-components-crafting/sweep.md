# Sweep: iteration 5 (components and crafting)

`npm run sweep`, 5 seeds. Before = main at 8fab21d. After = this change's DEFAULT_BALANCE.

## Before (main)

```
== live
  3500: first10 d8.2 cycle2 5.4d cycle3 4.2d prestiges 5.6 blackout d3.0 deepest 21 reward 1.00 week1 items 16.4 (opens with an item 0.57) chests 9.0 sold 19.0
  7000: first10 d4.2 cycle2 2.6d cycle3 1.6d prestiges 6.0 blackout d1.4 deepest 71 reward 1.00 week1 items 31.0 (opens with an item 0.83) chests 20.6 sold 66.6
  12000: first10 d3.0 cycle2 1.2d cycle3 1.0d prestiges 6.0 blackout d1.4 deepest 113 reward 1.00 week1 items 51.2 (opens with an item 0.90) chests 56.8 sold 231.2
  -- 90 days (targets for 7,000 steps unless noted; ✓/✗ = meets the pacing spec)
  3500: gap 32d (6-32)  (baseline, vs 10) depth/run 5.74✓ climb 2.24d  dead 19%  walkback d30/60/90 2257/2619/1696  enemy1 51/3/1 steps
  7000: gap 6d (4-6)✓ depth/run 12.94✓ climb 1.33d✓ dead 31%✓ walkback d30/60/90 1359/2317/2456✗ enemy1 1/1/0 steps
  12000: gap 7d (5-7)  depth/run 15.58  climb 1.12d  dead 37%  walkback d30/60/90 1574/2598/3963  enemy1 1/0/0 steps
  every stat (7000, first10): cheapest d4.2, no-attack d5.2 (1.24x)✓, no-hp d6.4 (1.52x)✓, no-speed d8.0 (1.90x)✓
  armor reach (Epic sets): widest +2 (floor 1, armor 1, blocks to 3)✓; floor 10 blocks to 8, floor 20 blocks to 12, floor 30 blocks to 19, floor 40 blocks to 23

```

## After

```
== live
  3500: first10 d6.6 cycle2 4.4d cycle3 4.2d prestiges 5.6 blackout d3.0 deepest 25 reward 1.00 week1 items 16.0 (opens with an item 0.55) chests 11.4 sold 27.0 crafted 3.4
  7000: first10 d3.8 cycle2 2.8d cycle3 1.6d prestiges 6.0 blackout d2.0 deepest 72 reward 1.00 week1 items 28.8 (opens with an item 0.75) chests 20.2 sold 63.8 crafted 6.2
  12000: first10 d2.8 cycle2 1.4d cycle3 1.2d prestiges 6.0 blackout d1.4 deepest 122 reward 1.00 week1 items 48.8 (opens with an item 0.87) chests 65.6 sold 269.8 crafted 8.0
  -- 90 days (targets for 7,000 steps unless noted; ✓/✗ = meets the pacing spec)
  3500: gap 17d (6-17)  (baseline, vs 10) depth/run 7.34✓ climb 2.28d  dead 21%  walkback d30/60/90 2365/1623/2517  enemy1 17/12/1 steps
  7000: gap 6d (4-6)✓ depth/run 12.97✓ climb 1.67d✓ dead 29%✓ walkback d30/60/90 1349/1960/2893✗ enemy1 2/1/0 steps
  12000: gap 6d (5-6)  depth/run 14.70  climb 1.00d  dead 36%  walkback d30/60/90 1778/2261/3644  enemy1 1/0/0 steps
  every stat (7000, first10): cheapest d3.8, no-attack d5.0 (1.32x)✓, no-hp d5.0 (1.32x)✓, no-speed d8.8 (2.32x)✓
  armor reach (Epic sets): widest +2 (floor 1, armor 1, blocks to 3)✓; floor 10 blocks to 8, floor 20 blocks to 12, floor 30 blocks to 19, floor 40 blocks to 23
```

## Tuning notes

- Proposal numbers (recipes Sword 3 Scrap … Boots 4 Hide, ×1.5 a tier; auto-equip by stats for weapons and armor; Rare/Epic armor +1/+2): 7,000-step first floor 10 day 3.8, 3,500 day 6.4, 10.6 items crafted in week 1, dead steps 40%, skipping Attack only 1.11× slower (target 1.2×).
- Rarity armor points (+1/+2) let a floor-1 Epic set fully block enemies to floor 11 (armor reach +10, target ≤ +2). Built instead: Mail, the only kind with no dodge or crit, gets the rarity's points as dodge (Rare +2%, Epic +4%), so rarity still shows on Wooden Mail. Armor reach stays +2.
- Auto-equip by stats for weapons puts same-tier Mauls on by themselves. With crafting off that alone moved dead steps 31% → 38% and skipping Attack to 1.10×. Built: armor compares by stats (armor, then dodge + crit), weapons still by tier, then rarity. Dead steps 29%, skipping Attack 1.32×.
- Recipes doubled (Sword 6 Scrap, Maul 8 Scrap + 4 Tusk, Helm 4 Scrap + 4 Hide, Mail 10 Scrap, Boots 8 Hide) and ×1.7 a tier: about 6 crafts in the 7,000-step first week. Tripling them only moved the 7,000-step first floor 10 from 3.8 to 4.0 and left 3,500 at 6.6.
- Seeds 1-5 run fast for this balance. Over 20 seeds (45 days): 3,500 first floor 10 day 8.0, 7,000 day 4.3, cycle 2 / first 0.70; skipping Attack 1.30×, HP 1.33×, Speed 2.33×; dead steps 33%.
- Enemy hit 2 → 2.2 (5 seeds): 7,000 day 4.4, 3,500 day 7.6. Enemy HP 12 → 18 with weapon stat auto-equip passed the first-week targets but made the second climb slower than the first on seed 1 (cycle 2 / first 0.76).
