# Iteration 3: Run-wide prestige multipliers (Legacy)

## Why

New deepest floors stop coming. A 7,000-step walker goes up to 32 days with no new record (target: 7), and from about day 50 every run ends on the same floors 35 to 45. Cause: the four permanent upgrades add a flat +20% (or +10%) per level while their cost grows ×1.6 a level, so every extra floor of depth buys a smaller and smaller step up, and enemies keep growing 26% (HP) and 22% (hits) per floor. Gold multipliers alone don't fix it either (tried: ×1.1 to ×2 gold per level, or per record floor): they push the wall a few floors and it stays there. What moves the wall every run is a bonus that **multiplies** per level (the research's "6a: multiplicative run-wide upgrades, the main lever for the record stall").

## What Changes

- **New permanent upgrade: Legacy**, in the prestige shop next to Might, Vigor, Stride and Greed. Each level multiplies Attack and max HP by ×1.15 and Speed by ×1.03, compounding (level 10 = ×4.0 Attack and HP, ×1.34 Speed). Speed was proposed at ×1.05 and tuned to ×1.03 during the build (Sam's answer 2, see below). Cost 5 × 1.6^level points (5, 8, 13, 21, 33 …). Like the others, it survives prestige, and a level bought mid-run also raises current HP by the same share.
- Might, Vigor, Stride and Greed stay as they are (additive, cheap early boosts). Legacy is the late lever: it starts costlier and only beats them once runs pay tens of points.
- The prestige shop shows Legacy's effect as "×1.15 Attack and HP, ×1.03 Speed per level" and its current total ("now ×4.05 / ×1.34").
- Large point totals print compactly (12.3k, 4.5M), since a 12,000-step walker reaches millions of points by day 90.
- Save version 7 → 8 (Legacy level). Older saves load with Legacy at 0.

**Gameplay:** yes. Prototype sweep in a scratch copy, 5 seeds, 7,000-step walker unless noted (main → Legacy):

| Target | Goal | Main | Legacy |
| --- | --- | --- | --- |
| 1. Record gap after day 14 (7k / 3.5k) | ≤ 7 / ≤ 10 days | 32 ✗ / 29 ✗ | **7 ✓** / 25 ✗ |
| 2. Depth per run (7k / 3.5k) | ≥ 1 / ≥ 0.7 | 3.1 / 1.1 | 12.2 / 3.2 |
| 3. Climb back to floor 10 | ≥ 1 day | 0.38 ✗ | 0.03 ✗ |
| 4. Dead-step share | ≤ 40% | 39% | 39% |
| 5. Walk back d30 / 60 / 90 | d60 ≤ 1,000, d90 < d30 | 1,343 / 932 / 818 ✓ | 2,016 / 1,215 / 2,138 ✗ |
| First floor 10 (7k / 3.5k), second climb / first | unchanged | 5.0 / 10.4, 0.72 | same |
| Deepest floor by day 90 (3.5k / 7k / 12k) | none | 15 / 33 / 43 | 15 / 60 / 100 |

The first week does not change (nobody can afford Legacy before the second prestige).

**Pacing spec changes** (with the reason):
- **Climb back** now measures the climb to the previous run's deepest floor (Sam's answer 1): every lasting bonus makes floor 10 easier by design.
- **Walk-back** stays as a target but is a known miss: the walk back can't drop below about 7 steps a floor (each enemy takes at least one tick and each walk to the next enemy or the stairs rounds up to a whole step), so deeper runs cost more steps to walk back however high Speed gets. Left for a later iteration.
- **Record cadence becomes pass/fail** for the 7,000-step walker, as planned when it was added ("baseline only until iteration 3 ships"). The 3,500-step walker stays a recorded baseline: it reaches about floor 15 and earns too few points for Legacy to matter by day 90.

**Sam's answers (2026-12-13, approved as recommended):** 1. the climb-back target becomes the climb back to the previous run's deepest floor; 2. the Speed share is tuned during the build and the trade-off reported (built at ×1.03, see `sweep.md`); 3. ×1.15, not ×1.12.

**Questions as asked:**
1. **Climb back (target 3) can't be met by any run-wide multiplier.** It asks that getting back to floor 10 after a prestige takes a full day in the first 60 days; every bonus that survives prestige makes floor 10 easier, by design (0.38 days on main, 0.03 with Legacy). Recommendation: replace it with "climbing back to the **previous run's deepest floor** takes at least one day", which is the climb the player actually feels. Alternative: drop it.
2. **Walk-back (target 5) misses** with Legacy, because runs go much deeper and floors grow 20% each. Speed ×1.08 per Legacy level fixes the walk-back trend but pushes dead steps to 53%. I'd tune the Speed share during apply and report the trade-off rather than retune floors in this change.
3. **Depth per run of 12 floors** is a big jump from 3. If runs end too deep too fast in the playtest, ×1.12 instead of ×1.15 gives 7 floors per run with an 11-day record gap.

**Native code:** none (logic, one shop row, save migration). The dev APK picks it up as an EAS Update.

**Out of scope:** changing Might / Vigor / Stride / Greed; gold-only or per-record multipliers (tried, see Why); auto-skip of harmless floors (rejected 2026-12-13); multipliers tied to loot or crafting (iterations 4 and 5); head starts (iteration 7); healing; card wording.

## Capabilities

### New Capabilities

### Modified Capabilities
- `prestige`: a fifth permanent upgrade, Legacy, whose bonus compounds per level.
- `save-data`: version 8 (Legacy level).
- `pacing`: record cadence is pass/fail for the 7,000-step walker; "currently" numbers.

## Impact

Balance numbers and stat formulas, the permanent upgrade list and prestige shop row, compact number formatting, save version and migration, the simulator's point spending (it already buys the cheapest permanent upgrade, so Legacy joins without a policy change), tests, `roadmap.md` and `decisions.md`, and this change's sweep record. No new dependencies.
