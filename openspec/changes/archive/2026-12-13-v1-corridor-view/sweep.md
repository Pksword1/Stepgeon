# Sweep: V1 corridor view

No rule or number changed, so the sweep must match main exactly. `npm run sweep` (5 seeds, 45-day lines plus the 90-day block) on main at 7c5fcac and on this branch, diffed: identical.

```
== live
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

No pacing target moved; the pacing spec is unchanged.
