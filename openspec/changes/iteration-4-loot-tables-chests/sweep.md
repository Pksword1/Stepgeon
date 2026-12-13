# Sweep: iteration 4 (loot tables, rarities, chests)

`npm run sweep`, 5 seeds. Before = main at 862c5ea. After = this change's DEFAULT_BALANCE.

## Before (main)

```

== live
  3500: first10 d10.4 cycle2 6.0d cycle3 4.6d prestiges 5.4 blackout d3.2 deepest 15 reward 1.00 week1 items 10.2 (opens with an item 0.39)
  7000: first10 d5.0 cycle2 3.6d cycle3 2.0d prestiges 5.4 blackout d2.0 deepest 53 reward 1.00 week1 items 18.0 (opens with an item 0.46)
  12000: first10 d3.6 cycle2 2.4d cycle3 1.2d prestiges 6.4 blackout d1.4 deepest 97 reward 1.00 week1 items 21.8 (opens with an item 0.54)
  -- 90 days (targets for 7,000 steps unless noted; ✓/✗ = meets the pacing spec)
  3500: gap 25d (13-25)  (baseline, vs 10) depth/run 3.30✓ climb 2.67d  dead 19%  walkback d30/60/90 3069/2397/1794  enemy1 64/40/1 steps
  7000: gap 5d (4-5)✓ depth/run 12.78✓ climb 1.91d✓ dead 30%✓ walkback d30/60/90 1402/1950/2029✗ enemy1 5/1/1 steps
  12000: gap 9d (4-9)  depth/run 13.70  climb 1.29d  dead 37%  walkback d30/60/90 1230/1826/2590  enemy1 1/1/0 steps
  every stat (7000, first10): cheapest d5.0, no-attack d7.2 (1.44x)✓, no-hp d21.8 (4.36x)✓, no-speed d9.6 (1.92x)✓
  armor reach: widest +2 (floor 1, armor 1, blocks to 3)✓; floor 10 blocks to 5, floor 20 blocks to 10, floor 30 blocks to 17, floor 40 blocks to 21
```

## After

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

## Tuning notes

- First try (proposal numbers: sale value 2 × the tier's base enemy gold, chest gold 5×, chest odds 40% Rare / 12% Epic) made gold flood in: 7,000-step first floor 10 on day 3.4 and 3,500 on day 5.6, 91 sales in week 1. Built with sale value 0.25 × base enemy gold (a Common Wooden item sells for 1 gold, a Rare for 3, an Epic for 8), chest gold 2×, chest odds 30% / 8%.
- Even with no sale gold at all, chests and rarer gear bring the 3,500-step first floor 10 forward by about 1.5 days. Over 20 seeds (30 days): main 9.65 / 5.25 days (3,500 / 7,000), no chests 8.85 / 4.95, this change 7.75 / 4.15 before the chest and sale cuts. Seeds 1-5 (the sweep's) are slower than average, so main's 10.4 only just met the 3,500-step target.
- Raising enemy HP barely moves the 3,500-step walker (base HP 16: day 8.6). Base enemy hit 2 → 2.4 puts it back at day 10.0 (7,000: 4.8). Sam's call (see the proposal).
- Armor reach is now measured with full Epic sets, the best armor that can drop: still +2.
