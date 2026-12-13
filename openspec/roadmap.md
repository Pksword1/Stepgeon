# MVP roadmap

The order of the OpenSpec changes that make up the MVP. Each iteration is one change: proposal (Sam approves), one PR, `npm run sweep` before and after, merge to `main` (EAS Update to the development channel), about a week of phone playtesting, archive. Decisions behind this plan are in `decisions.md`. Full write-up with pacing risks: https://claude.ai/artifact/MBB31EGhbBDsHimxsYp7iS

MVP line (Sam, 2026-12-13): iterations 0 to 8 plus V1 to V3. Iteration 0 waits for the incremental-game design research (scaling curves, prestige friction points), which may adjust this plan.

| # | Iteration | Size | Depends on | In it |
| --- | --- | --- | --- | --- |
| 0 | Foundations (no gameplay change) | S | none | Save the "While you walked" card and add up several opens; seeded RNG in the save; enemy stats as data (one type matching today's numbers); extra sim columns |
| 1 | Ticks and attack speed | M | 0 | Step = tick, distance = floor unit (spec wording); hero and enemy swing every N ticks; 2 to 3 enemy types per floor; same-tick order rule |
| 2 | Gear slots, armor, dodge, crit | M to L | 1 | Character screen: weapon, head, body, feet. Fixed-stat items (never rolled). Flat armor (no minimum hit: enough armor fully blocks weak enemies), dodge, crit from gear only, seeded per swing. Enemies get small amounts. Items from a fixed end-of-floor chest. Gear resets on prestige |
| 3 | Loot tables and treasure chests | M | 2 | Per-enemy-type drop tables; chests with gold and an item; capped inventory; duplicates sell for gold |
| 4 | Components and crafting | M | 3 | Components drop; recipes (components only, no gold); components reset on prestige |
| 5 | Set bonuses | S | 2, 4 | Set name on items; 2 and 3 piece bonuses |
| 6 | Prestige 2 | S to M | 2, 4 | Head starts (starter weapon, basic armor set, components); multiplicative run-wide upgrades |
| 7 | Biomes | M | 1, 3 | Floors grouped into biomes with their own enemy roster, loot and colours |
| 8 | Logbook | M | 7 | Creature (on kill), location (per step in a biome) and item entries; survive prestige; small capped bonuses |
| V1 | Corridor view | M | 1 | Over-the-shoulder hero in a square corridor (original early-3D look); bobs forward live while the app is open, sped-up replay of synced steps on a later open. Drawing library = native package, new dev APK |
| V2 | Gear on the hero | S to M | 2 | Equipped items change the hero sprite |
| V3 | Biome looks | S to M | 7 | Wall textures and colours per biome, chests drawn in the corridor |

Highest pacing risk: 2 (flat armor with no healing), 3 (gear stacking on upgrades), 6 (cycle 2 is already 0.59 of the first climb, near the 0.5 floor).

After the MVP: random events (banes and boons: traps, healing fountains), healing (regeneration, healing armor, lifesteal procs), selling or salvaging from the inventory, gold costs for crafting.
