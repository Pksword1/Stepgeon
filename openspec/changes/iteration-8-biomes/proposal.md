# Iteration 8: Biomes

## Why

Every floor today is the same purple stone corridor with the same Rat, Goblin and Ogre, only bigger. A 7,000-step walker is past floor 75 by day 45 and has met nothing new since day 1. The roadmap's iteration 8 groups floors into biomes, each with its own enemies, loot and colours, so going deeper shows the player somewhere new. It is also the ground for the logbook (iteration 9: location entries per biome, creature entries per enemy) and for V3 (biome textures).

## What Changes

- **Floors come in biomes of 10.** Five biomes, then they start again from the first (floor 51 is the Cellar again, with floor-51 enemies). Floors 1-10 stay exactly as today, so the first climb to prestige does not change:

  | Floors | Biome | Quick (every step) | Middle | Heavy (3rd floor of each line-up cycle) |
  | --- | --- | --- | --- | --- |
  | 1-10 | Cellar | Rat | Goblin | Ogre |
  | 11-20 | Fungal Caves | Spore Bat | Myconid | Cave Troll |
  | 21-30 | Sunken Crypt | Skeleton | Ghoul | Wraith |
  | 31-40 | Magma Deep | Fire Imp | Salamander | Magma Golem |
  | 41-50 | The Abyss | Shade | Horror | Devourer |

- **Each biome has its own three enemy types and three line-ups**, in the same pattern as today (quick, middle, quick / middle, quick, middle / quick, middle, heavy), restarting at each biome's first floor. New types are built from the same knobs (HP, hit, gold, swing interval, dodge, crit) and each one leans a different way, at about the strength of the Cellar enemy in its spot: Spore Bats dodge 20%, Myconids are tough and hit softly, Cave Trolls hit hard every 5th tick, Skeletons crit, Wraiths dodge 20%, Magma Golems hit very hard every 6th tick, Abyss enemies both dodge and crit. Floor-by-floor growth is unchanged; the numbers are in `specs/biomes`.
- **Each enemy type has its own loot table**, so biomes favour different gear: the Caves drop light pieces (Helms, Boots), the Crypt armor (Mail, Helms), the Magma Deep weapons (Swords, Mauls), the Abyss everything with slightly better rarity odds. Drop chances and components follow the spot (quick ones drop Hide, middle ones Scrap, heavy ones Tusk, as Rats, Goblins and Ogres do), so recipes do not change. Item tiers still follow the floor (4 floors a tier), not the biome.
- **Colours:** the corridor's walls, floor, ceiling and torch light take the biome's palette (Cellar purple stone as today; Caves teal with cyan glow; Crypt grey-blue with pale-green torches; Magma dark red with orange glow; Abyss near-black violet with magenta glow). New enemies use the Rat, Goblin or Ogre shape for their spot in their own colours (proper art is V3).
- **On screen:** the corridor overlay names the biome ("FUNGAL CAVES · FLOOR 14"), and laps after floor 50 add a numeral ("CELLAR II · FLOOR 53"). The card adds "Reached the Sunken Crypt" when a walk's deepest floor is in a later biome than the floor it started on.
- No save change: the biome comes from the floor.

**What the sim says (prototype, 5 seeds + 20-seed second climb):** every pacing target still holds. First floor 10 and first blackout are unchanged (the Cellar is untouched). The 7,000-step walker: second climb 0.58 (20 seeds, ✓), gap 6 days ✓, depth per run 12.6 ✓, climb-back 1.50 days ✓, dead steps 32% ✓ (was 29%); deepest floor by day 45 77 (was 80). The 3,500-step walker's record gap (a baseline, not pass/fail) gets longer, 13 → 28 days on the worst seed: it spends most of the 90 days in the Caves. Walk-back stays the known miss. Numbers are tuned in the build; see `sweep.md` once built.

**Gameplay:** yes. Targets it can move: second climb, record cadence, depth per run, climb-back, dead-step share, walk-back, armor reach (Crypt and Abyss enemies hit differently). No new target; the sweep gains a column for the day each biome is first reached.

**Native code:** none (Skia is already in). Ships as an EAS Update to the development channel.

**Out of scope:** bosses at the end of a biome (parked in `decisions.md`), biome-specific components or recipes (component names stay Hide, Scrap and Tusk even for a Skeleton), new enemy mechanics beyond the existing knobs, wall textures, enemy art and chests drawn in the corridor (V3), logbook entries (iteration 9), random events.

**Choices to confirm (my picks):** 10 floors a biome (so the first biome ends at the prestige floor), and biomes repeating with a numeral after floor 50 rather than the Abyss going on for ever.

## Capabilities

### New Capabilities
- `biomes`: which floors form which biome, each biome's enemy types, line-ups, loot tables and colours, and how biomes repeat.

### Modified Capabilities
- `delve`: line-ups come from the floor's biome; the card names a newly reached biome.
- `corridor-view`: biome colours, biome name in the overlay, new enemies drawn.
- `pacing`: the sweep prints the day each biome is first reached.

## Impact

`balance.ts` (biomes, new enemy types and loot tables), enemy type lookup by biome, corridor palette and enemy looks, overlay and card text, simulator (biome days), tests, `roadmap.md` and `decisions.md`. Prototype: `/mnt/project-files/iteration-8/biomes-prototype.patch` in the project files.

## As built (2026-12-14)

- Sam approved as proposed (10 floors a biome, repeating with a numeral after floor 50).
- Built as proposed. Biomes replace the single enemy roster in the balance; nothing is saved (the biome comes from the floor). The main screen's status line also names the biome.
- Sweep after: every target holds; 7,000 steps second climb 0.58 (20 seeds), gap 6 days, climb-back 1.50 days, dead steps 32%. See `sweep.md`. Web preview check of every biome: `/mnt/project-files/iteration-8/biome-corridors.png` in the project files.
