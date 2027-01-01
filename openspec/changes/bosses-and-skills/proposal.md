# Bosses and hero skills

## Why

Sam asked for more RPG elements in the core loop and chose bosses and hero skills first. Today a fight near the run's deepest floor lasts about 1 to 3 steps, so there is nothing to build up to and no room for combat choices. Bosses give each biome a climax, and skills give the player a build to choose.

## What Changes

- **A boss ends every 10th floor.** It stands in the last enemy spot and must fall before the stairs open. Once beaten, it stays beaten until the next prestige.

| Floor | Boss | HP | Hit | Swings | Twist |
| --- | --- | --- | --- | --- | --- |
| 10 | Rat King | ×13.5 | ×0.3 | every step | dodges 5% |
| 20 | Sporemother | ×18 | ×0.8 | every 2nd | a long, steady fight |
| 30 | Bone Warden | ×13.5 | ×1.2 | every 3rd | dodges 15% |
| 40 | Cinder Titan | ×21 | ×3 | every 6th | slow, huge blows |
| 50 | Hollow King | ×16.5 | ×1.4 | every 3rd | crits 20% |

  The five repeat from floor 60 on. Numbers multiply the floor's normal enemy, as for every type.
- **Bosses keep their wounds.** If the hero blacks out, the boss still has the damage. Every attempt counts, so no walk is wasted.
- **Boss rewards:** 10 times the floor's enemy gold, one item that is Rare or Epic, and a logbook entry (20 creatures instead of 15).
- **Skills.** The hero learns five, for life. Every step charges the equipped ones, walking or fighting, and a charged skill fires by itself at its next use.

| Learned | Skill | Charge | What it does |
| --- | --- | --- | --- |
| Floor 4 | Power Strike | 25 steps | the next hit deals 2.5 times the damage |
| Floor 8 | Brace | 20 steps | the next hit taken does 60% less |
| First Rat King | Sunder, and the second slot | 40 steps | 30% more damage for the rest of the fight |
| Floor 17 | Plunder | 60 steps | the next enemy beaten pays double gold |
| First Sporemother | Stagger | 30 steps | the enemy loses its next swing |

- **The choice:** one slot at first, two after the first Rat King. Skills are swapped on the Gear screen at any time. Nothing is asked before or during a walk, and a new skill fills an empty slot by itself.
- **On screen:** the corridor draws a boss as a larger, crowned version of its biome's heavy enemy and names a skill when it fires. The card says "Beat the Rat King", "Learned Sunder" and "The Sporemother is down to 62%".
- **Floors below 10 get 17% tougher each instead of 15%**, to take back the depth that skills add.
- Save version 15 → 16.

## What the sim says

Prototype, 20 seeds, 90 days, 7,000 steps a day. Details in `sweep.md`.

| | Today | This change |
| --- | --- | --- |
| Deepest floor, day 30 / 90 | 22 / 36 | 25 / 36 |
| First floor 10 (average) | day 3.5 | day 3.5 |
| Tries to beat the boss on floor 10 / 20 / 30 (median) | | 1 / 6 / 8 |
| Steps spent fighting it, all tries | | 37 / 71 / 71 |
| From reaching floor 20 to reaching 21 | 1 day | 4 days |

- **No skill pair is the obvious best.** The five pairs tested end on floors 24 to 25 on day 30 and 35 to 36 on day 90. With no skill equipped it is 21 and 34.
- **Wounds matter.** At the same boss strength, without them floor 20's boss takes about 15 tries and 8 days.
- **Not in the test:** Plunder, the sure Rare item, and the boss's sure logbook entry.

**Gameplay:** yes. Two pacing targets change, and one is new:
- **Record cadence:** at most 28 days on 18 of 20 seeds (was 24). Bosses hold the record at floors 20 and 30 for some days.
- **First prestige, 3,500 steps:** day 5 to 14 (was 6 to 14). Early skills bring the average from day 6.5 to 5.5.
- **New:** the median walker passes each of the first three bosses within 10 days of reaching its floor (1, 4 and 7 in the test).

The other 7,000-step targets I measured hold: second climb (0.57), dead steps (38% of 40%) and depth by day. The prototype did not measure depth per run, climb-back, walk-back or the skipped-stat ratios; the full sweep checks them during the build.

**Native code:** none. The playtest needs a new local APK for Sam's phone.

**An existing save** keeps everything. Skills already earned by its record are learned at once, and bosses on floors this run has already passed count as beaten.

## Capabilities

### New Capabilities
- `bosses`: the boss on every 10th floor, its wounds, its reward and how long it stays beaten
- `skills`: learning, equipping, charging and firing hero skills

### Modified Capabilities
- `delve`: tougher floors go from 15% to 17%; new card lines
- `biomes`: the last spot of a biome's 10th floor holds its boss
- `logbook`: boss entries, 20 creatures
- `prestige`: bosses return and skills stay
- `pacing`: the targets above, and a skill policy for the simulated player
- `save-data`: version 16

## Impact

Game rules (`delve.ts`, `balance.ts`, a new `skills.ts`), save and migration (`state.ts`), simulator and sweep, corridor playback and drawing, the Gear screen and the card. No new packages.

It builds on the Hometown core (`hometown-core`), which must be playtested and archived first.

## Out of scope

Own art for each boss, more skills (floor 30's boss teaches none yet), skill levels, classes, hero XP, status effects, quests, and the Training perks from the skill tree draft. Some drafted perks (Opening Blow, Bulwark) are close to these skills and will need another look. Skills never heal: Second Wind stays the only healing.
