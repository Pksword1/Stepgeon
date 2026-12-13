# Sweep: iteration 3 (Legacy)

`npm run sweep`, 5 seeds. "Before" is main (no Legacy); the climb column there already uses the new definition (climb back to the previous run's deepest floor). On main's old definition (back to floor 10) the 7,000-step climb was 0.38 days.

## Before (main, Legacy off)

```
  3500: first10 d10.4 cycle2 6.0d cycle3 4.6d prestiges 5.4 blackout d3.2 deepest 15 reward 1.00 week1 items 10.2 (opens with an item 0.39)
  7000: first10 d5.0 cycle2 3.6d cycle3 2.0d prestiges 5.4 blackout d2.0 deepest 33 reward 1.00 week1 items 18.0 (opens with an item 0.46)
  12000: first10 d3.6 cycle2 2.4d cycle3 1.2d prestiges 5.4 blackout d1.4 deepest 43 reward 1.00 week1 items 21.8 (opens with an item 0.54)
  -- 90 days
  3500: gap 29d (13-29)  (baseline, vs 10) depth/run 1.13✓ climb 2.40d  dead 20%  walkback d30/60/90 3069/2554/1949  enemy1 64/26/5 steps
  7000: gap 32d (15-32)✗ depth/run 3.14✓ climb 2.09d✓ dead 39%✓ walkback d30/60/90 1343/932/818✓ enemy1 2/2/1 steps
  12000: gap 30d (19-30)  depth/run 2.60  climb 1.89d  dead 52%  walkback d30/60/90 879/713/765  enemy1 1/1/1 steps
  every stat (7000, first10): cheapest d5.0, no-attack d7.2 (1.44x)✓, no-hp d21.8 (4.36x)✓, no-speed d9.6 (1.92x)✓
  armor reach: widest +2 (floor 1, armor 1, blocks to 3)✓
```

## After (Legacy ×1.15 Attack and HP, ×1.03 Speed, cost 5 × 1.6^level)

```
  3500: first10 d10.4 cycle2 6.0d cycle3 4.6d prestiges 5.4 blackout d3.2 deepest 15 reward 1.00 week1 items 10.2 (opens with an item 0.39)
  7000: first10 d5.0 cycle2 3.6d cycle3 2.0d prestiges 5.4 blackout d2.0 deepest 53 reward 1.00 week1 items 18.0 (opens with an item 0.46)
  12000: first10 d3.6 cycle2 2.4d cycle3 1.2d prestiges 6.4 blackout d1.4 deepest 97 reward 1.00 week1 items 21.8 (opens with an item 0.54)
  -- 90 days
  3500: gap 25d (13-25)  (baseline, vs 10) depth/run 3.30✓ climb 2.67d  dead 19%  walkback d30/60/90 3069/2397/1794  enemy1 64/40/1 steps
  7000: gap 5d (4-5)✓ depth/run 12.78✓ climb 1.91d✓ dead 30%✓ walkback d30/60/90 1402/1950/2029✗ enemy1 5/1/1 steps
  12000: gap 9d (4-9)  depth/run 13.70  climb 1.29d  dead 37%  walkback d30/60/90 1230/1826/2590  enemy1 1/1/0 steps
  every stat (7000, first10): cheapest d5.0, no-attack d7.2 (1.44x)✓, no-hp d21.8 (4.36x)✓, no-speed d9.6 (1.92x)✓
  armor reach: widest +2 (floor 1, armor 1, blocks to 3)✓
```

## Speed share (Sam's answer 2)

7,000-step walker, 90 days, Attack/HP factor ×1.15 in every row:

| Legacy Speed per level | Record gap | Climb back | Dead steps | Walk back d30 / 60 / 90 |
| --- | --- | --- | --- | --- |
| ×1.00 | 10 ✗ | 1.71 | 21% | 1,951 / 4,332 / 6,486 ✗ |
| **×1.03 (built)** | **5 ✓** | **1.91** | **30% ✓** | 1,402 / 1,950 / 2,029 ✗ |
| ×1.05 (proposed) | 5 ✓ | 1.24 | 41% ✗ | 1,453 / 1,486 / 2,122 ✗ |
| ×1.08 | 5 ✓ | 0.42 ✗ | 54% ✗ | 1,374 / 1,170 / 1,926 ✗ |

More Speed makes each walk back cheaper but gets the hero to the frontier sooner, so it blacks out more often and spends more of the day re-walking (dead steps). ×1.03 is the only row that meets every target but walk-back. Walk-back misses in every row: a floor costs at least about 7 steps (3 enemies at one tick or more each, and 4 walks that each round up to a whole step), so deeper runs cost more steps to walk back however fast the hero is.

## Targets

- Met: first week unchanged (first floor 10 day 5.0 / 10.4, first blackout day 2.0, every walk pays off); record gap 5 days (was 32); depth per run 12.8; climb back 1.9 days; dead steps 30%; every stat matters; armor reach.
- Missed: walk-back (1,950 steps on day 60; day 90 above day 30), known and left for a later iteration; second climb / first still 0.72 (target 0.5 to 0.7; Legacy can't be afforded before the second climb ends). The 3,500-step record gap is a recorded baseline (25 days, was 29).
