# MVP roadmap

The order of the OpenSpec changes that make up the MVP. Each iteration is one change: proposal (Sam approves), one PR, `npm run sweep` before and after, merge to `main` (EAS Update to the development channel), a playtest (in the Android emulator until this MVP timeline is finished, then on the phone), archive. Decisions behind this plan are in `decisions.md`. Full write-up with pacing risks: https://claude.ai/artifact/MBB31EGhbBDsHimxsYp7iS

MVP line (Sam, 2026-12-13): every iteration below, 0 to 9 plus V1 to V3. Iteration 0 waits for the final pacing targets from the incremental-game design research (https://claude.ai/artifact/MWwJsxdr4LyaN2p2cgj6Ac); they go into `specs/pacing/spec.md` and the sim measures them from iteration 0 on.

| # | Iteration | Size | Depends on | In it |
| --- | --- | --- | --- | --- |
| 0 | Foundations (no gameplay change). **Done 2026-12-13** (PR 7, archived) | S | none | Save the "While you walked" card and add up several opens; seeded RNG in the save; enemy stats as data (one type matching today's numbers); the pacing targets below added to `specs/pacing/spec.md`; sim gets a 90-day option, alternative buy policies, a column per target, and walk-back steps plus distance to floor 1's first enemy on days 30/60/90 |
| 1 | Ticks and attack speed. **Done 2026-12-13** (PR 11, archived) | M | 0 | Step = tick, distance = floor unit (spec wording); proposed retune of floor growth and Speed growth (about +20% each, see below); hero and enemy swing every N ticks; 2 to 3 enemy types per floor; same-tick order rule |
| 2 | Gear drops, armor, dodge, crit. **Done 2026-12-13** (PRs 17-19, archived) | M to L | 1 | Character (Gear) screen: weapon, head, body, feet; Settings screen with an auto-equip switch. Fixed-stat items (never rolled). Beaten enemies drop an item by chance from the floor's tier pool (no duplicates); better tiers go on by themselves. Flat armor (no minimum hit), dodge, crit from gear only, seeded per swing. Rats dodge, Goblins crit. Gear resets on prestige |
| 3 | Run-wide prestige multipliers. **Done 2026-12-13** (Legacy; PR 22, archived) | S | 2 | Permanent upgrades that multiply across all runs. Speed scaling is how re-walking cleared floors gets fast; no auto-skip of harmless floors |
| 4 | Loot tables and treasure chests. **Done 2026-12-13** (PR 25, archived) | M | 2 | Per-enemy-type drop tables (chances, pools, rarer items) on top of iteration 2's single drop chance; treasure chests with gold and an item; capped inventory; duplicates drop and sell for gold |
| 5 | Components and crafting. **Done 2026-12-13** (PR 28) | M | 4 | Components drop; recipes (components only, no gold); components reset on prestige |
| 6 | Set bonuses. **Done 2026-12-14** (PRs 30-31, archived) | S | 2, 5 | Set name on items; 2 and 3 piece bonuses |
| 7 | Prestige head starts. **Done 2026-12-14** (PRs 33-34, archived) | S | 2, 5 | Start a run with a starter weapon, then a basic armor set, then components |
| 8 | Biomes. **Done 2026-12-14** (PRs 36-37, archived) | M | 1, 4 | Floors grouped into biomes with their own enemy roster, loot and colours |
| 8b | Loop health (added 2026-12-14 after the main loop review). **Done 2026-12-16** (PRs 39-41, archived) | S | 8 | Prestige hint after 5,000 steps with no new deepest floor (card and button; the sim prestiges on it), Spend all gold, Max on permanent upgrades. Prestige point growth measured and kept |
| 9 | Logbook. **Done 2026-12-16** (PRs 42-43, archived) | M | 8 | Creature (on kill), location (per step in a biome) and item entries; survive prestige; small capped bonuses |
| V1 | Corridor view. **Done 2026-12-13** (PRs 14 and 15, archived) | M | 1 | Over-the-shoulder hero in a square corridor (original early-3D look); bobs forward live while the app is open, sped-up replay of synced steps on a later open. Drawing library = native package, new dev APK |
| V2 | Gear on the hero. **Done 2026-12-16** (PRs 45-46, archived) | S to M | 2 | Equipped items change the hero sprite |
| V3 | Biome looks. **Done 2026-12-17** (PRs 48-50, archived). **MVP timeline finished**: playtests move to the phone | S to M | 8 | Wall textures and colours per biome, chests drawn in the corridor |

## Pacing targets for iteration 0

From the incremental-game research (https://claude.ai/artifact/MWwJsxdr4LyaN2p2cgj6Ac). 7,000-step walker unless noted; "today" is the current balance.

| # | Target | Goal | Today |
| --- | --- | --- | --- |
| 1 | Record cadence: after day 14, longest stretch with no new deepest floor | <= 7 days (3,500: <= 10, recorded baseline). Pass/fail for 7,000 from iteration 3 | 12-22 days (16-34) |
| 2 | Each prestige run ends deeper than the last | >= 1 floor (3,500: 0.7) | 1.2 (0.5) |
| 3 | First 60 days: climb back to the previous run's deepest floor (unlock floor until iteration 3) | >= 1 day | 1.0-1.4 by runs 6-10 |
| 4 | Dead-step share over 90 days (steps on floors 5+ below the run's best) | <= 40% | 51% |
| 5 | Speed pays off: day-60 walk back to the run's best after a blackout | <= 1,000 steps, and fewer on day 90 than day 30 | ~1,800 |
| 6 | Every stat matters: never buying one stat slows first floor 10 | >= 20% slower | not measured |
| 7 | ~~Walker spread: 3,500 vs 12,000-step walker, days per milestone~~ Dropped 2026-12-13 (Sam: single-player, not a goal) | - | 2.7x |

Balance finding: with floors growing 5% each, more Speed raises the dead-step share (57-61%). Floors ~+20% each with Speed ~+20% a level gives 37% and reaches floor 1's first enemy in one step by day 60, but reaches floor 10 too fast, so it needs a retune. Proposed for iteration 1.

Highest pacing risk: 2 (flat armor with no healing), 3 (prestige multipliers and head starts shorten every later climb), 4 (gear stacking on upgrades).

After the MVP, the Hometown and the skill tree come first, one change each (design: https://claude.ai/artifact/8m7Zc3WAF6tRS9fDYgNKPx). 1. Hometown core: **built 2027-01-01** (PR 52), phone playtest next. The later steps are in the design and not approved yet.

After the MVP: random events (banes and boons: traps, healing fountains), healing (regeneration, healing armor, lifesteal procs), selling or salvaging from the inventory, gold costs for crafting.
