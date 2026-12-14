# Sweep: iteration 6 (armor sets)

`npm run sweep`, 5 seeds. New luck column: share of week-1 steps walked with a 2-piece / 3-piece set bonus.

## Before (main 9c66756)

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

## After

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

## Tuning notes

- **Proposal (Wooden Guard, Copper Swift, Bronze Keen; Guard at least +1 armor):** a full Wooden set went from 1 to 2 armor, so armor reach was +4 (floor 1 blocks to 5; target ≤ +2). On 5 seeds skipping Attack (1.10×) and skipping HP (1.14×) also fell under 1.2×.
- The "at least +1" also gave every 2-piece Guard set +1 armor even when its 25% rounded to nothing; dropped. Wooden armor is 1, so any Guard bonus on Wooden still rounds up to +1 and breaks armor reach. The cycle now starts at Keen (Wooden Keen, Copper Guard, Bronze Swift, Iron Keen …), which keeps armor reach at +2.
- 20 seeds (45 days, 7,000 steps), cycle order compared; first10 / cycle2 / skip Attack / skip HP / skip Speed / armor reach:
  - no set bonus: d4.1 / 2.5 / 1.22× / 1.21× / 2.00× / +2
  - Guard first: d4.0 / 2.5 / 1.14× ✗ / 1.12× ✗ / 1.91× / +4 ✗
  - Swift first: d4.0 / 2.5 / 1.20× ✗ / 1.17× ✗ / 1.98× / +2
  - **Keen first (built):** d3.9 / 2.4 / 1.31× / 1.26× / 1.76× / +2; dead steps 30%, gap 7d
- Set bonuses barely move first floor 10 (3.8 on the sweep's seeds, unchanged), so the bonus numbers stay as proposed. Most week-1 steps are walked with a 2-piece bonus (7,000: 51%), a full set is rarer (10%).
- cycle2 / first is 3.0 / 3.8 = 0.79 on the sweep's 5 seeds (was 0.74, the known miss for iteration 7) but 2.4 / 3.9 = 0.62 over 20 seeds (was 0.70): seed noise, not a set effect.
- One sim test compared a whole game run in 50-step slices with one in 100,000-step slices; a Swift set's fractional Speed made the last digit of the distance float differ, so the test now rounds the distance to 6 decimals.
