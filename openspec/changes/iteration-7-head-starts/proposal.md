# Iteration 7: Prestige head starts

## Why

A prestige wipes gear and components, so every run starts bare-handed. Sam asked for incremental-style "start with stuff" upgrades (roadmap: a starter weapon, then a basic armor set, then components) so later runs open with something in hand. The roadmap also hoped head starts would fix the second-climb miss (7,000 steps: second climb / first climb 0.79 on the sweep's 5 seeds, target 0.5-0.7).

## What Changes

- **A sixth permanent upgrade, Head Start**, bought with prestige points, kept through prestige. It has three levels and then is maxed; each level adds to the ones before:

  | Level | Cost | Every run starts with |
  | --- | --- | --- |
  | 1 | 2 points | a Wooden Sword |
  | 2 | 4 points | + Wooden Helm, Mail and Boots (the full Wooden set: Keen 3/3, +8% dodge and crit) |
  | 3 | 8 points | + a pouch of 12 Scrap, 14 Hide and 4 Tusk (about two Copper recipes once the run reaches floor 5) |

  All Common. Costs are a starting point, tuned in the build.
- **It pays out at once and on every prestige.** Buying a level gives that level's items and components straight away (items go through the usual auto-equip and bag rules, so a better worn piece stays on and an owned one is sold), and every prestige starts the new run wearing the full kit. Without this, the points from the first prestige would do nothing until the second one.
- **Shop row:** "Head Start · Lv 1 · Starts each run with: Wooden Sword · Next: Wooden armor set · 4 points", and "Maxed" after level 3. The prestige button text says the kit is kept ("Resets floor, gold, upgrades and gear. Permanent upgrades and your Head Start kit stay.").
- Save version 11 → 12 (Head Start level). Old saves load at level 0.

**What the sim says (prototype, 20 seeds):** head starts are mostly about feel, not pacing. Gear is not what slows the second climb (drops replace Wooden gear within a few floors; gold upgrades are the bottleneck): 7,000-step second climb / first climb is 0.60 on main and 0.58-0.63 with the kit at any cost from free to 3/6/12, and even a free tier-6 kit only reaches 0.55. On 20 seeds main already meets the 0.5-0.7 target; the sweep's 5-seed 0.79 is seed noise (cycles are counted in whole days). So this change also measures the second climb over 20 seeds (a quick 7,000-step line in the sweep) and the pacing spec judges it there. Other targets hold in the prototype sweep (first floor 10 unchanged at day 3.8 / 6.6, climb-back 1.67 days ≥ 1, dead steps 29%, gap 7 days; walk-back stays a known miss).

**Gameplay:** yes. Targets it can move: second climb (0.5-0.7), climb-back (≥ 1 day; a head start shortens every climb), record cadence and depth per run (points spent on Head Start are not spent on Might, Vigor or Legacy), dead-step share. No new target. First floor 10 cannot move (no prestige before it).

**Native code:** none. Ships as an EAS Update to the development channel.

**Out of scope:** kits above Wooden (more levels that raise the kit's material; measured with no pacing effect, a possible later sink for points), starting gold (moves the second climb a lot: 100 gold a level gives 0.50, 400 gives 0.44, below target), starting deeper than floor 1, Rare or Epic kit items, choosing the kit's pieces, re-walk tuning, the card wording fixes logged in `decisions.md`.

## Capabilities

### New Capabilities
None.

### Modified Capabilities
- `prestige`: the Head Start upgrade, its levels, costs and kit; what a prestige resets now gives the kit back.
- `save-data`: version 12.
- `pacing`: the second climb is judged over 20 seeds.

## Impact

`balance.ts` (Head Start costs and kit levels), `prestige.ts` (kit on prestige, payout on buy, maxed level), shop row and prestige text in `index.tsx`, save migration in `state.ts`, simulator (buys Head Start with the cheapest-first policy) and sweep (20-seed second-climb line), tests, `roadmap.md` and `decisions.md`. Prototype: `/mnt/project-files/iteration-7/head-start-prototype.patch` in the project files.

## As built (2026-12-14)

- Sam approved as proposed (Wooden kit, 2 / 4 / 8 points, judged on 20 seeds).
- Built as proposed. At a prestige the kit is worn whatever the auto-equip setting (the slots are empty); when a level is bought, its items go through the drop rules, so with auto-equip off they go to the bag.
- Sweep after: second climb 0.63 over 20 seeds (✓), climb-back 1.67 days, dead steps 29%, gap 7 days; first floor 10 unchanged at day 3.8 / 6.6. See `sweep.md`.
