# Tasks

## 1. Looks

- [x] 1.1 Biome look table: texture, light, drifting motes, detail colour and chest materials per biome; a figure per enemy type; tests: every biome has a full look and they differ, the repeats ("Cellar II") use the first round's, every enemy type has its own figure and keeps its role's size
- [x] 1.2 Draw each biome's dressing (Cellar brick and beams, Caves rock, moss, stalactites and mushrooms, Crypt blocks, niches and water, Magma basalt, cracks and lava channel, Abyss runes, seams and wisps) and the motes; details stay put as the hero walks
- [x] 1.3 Draw the chest in the biome's materials, opening with the lid tipping back, light and coins
- [x] 1.4 Draw the fifteen enemy figures; check every biome, enemy and chest in the web preview
- [x] 1.5 `npm run sweep` before and after identical (no rule change)

## 2. Playtest

- [x] 2.1 Playtest in the Android emulator: each biome (saves set to floors 3, 13, 23, 33, 43), a fight with each role, a chest opening live and in a replay, the stairs into a new biome in a replay, and that live play and replays stay smooth
- [x] 2.2 Playtest note in this file (what looked right, what looked off); Sam ticks the playtest (signed off 2026-12-17)
- [x] 2.3 `roadmap.md` (V3 done, MVP timeline finished) and `decisions.md` updated
- [x] 2.4 `npm run check` passes

## Playtest note (2026-12-17, Android emulator, main at 6fdf9fe)

- Right: every biome draws its own corridor (Cellar brick, beams, torches; Caves rock, moss, stalactites, glowing mushrooms, spores; Crypt blocks, skull niches, ripples, green braziers; Magma cracks, lava channel, embers; Abyss no ceiling, violet seams, runes, wisps), all fifteen enemy figures read as their creature, and each biome's chest opens with light and coins. Stairs into each new biome (11, 21, 31, 41, and Abyss to Cellar II at 51) switch the look with the fade. Live play on floor 43 (Horror, then Devourer) played in order at walking pace. Gear shine, hit flash and defeat fade still work; nothing cuts off the hero.
- Off: the Magma walls read as vertical brown planks more than basalt, and the lava channel looks like a flat orange carpet; the Magma Golem and Cave Troll are dark on dark walls until close; the Magma chest sits on the lava channel. Older than V3: for a moment before a replay starts, the header shows the end floor over black.
- Smoothness: the emulator janks in every biome alike (median frame about 28 ms, the Cellar too), so V3 adds no visible cost; a real check needs the phone after the MVP.
- Fixed after the playtest (Sam chose to fix first): Magma walls are now dark basalt blocks of uneven length instead of plank-like stripes, the lava channel glows over its banks with bright streaks flowing toward the hero, the Cave Troll is a lighter mossy olive with a faint glow behind it, and the Magma Golem is lighter rock glowing from its cracks. The Magma chest on the lava and the end-floor header flash before a replay are left as they are.
- Recheck on main at 824a6a0 (PR 50): Magma walls read as basalt, the lava streaks flow toward the hero, the Golem and Troll are clear at a distance and in a fight. Minor: the glow behind the Troll is faint (its colour carries it), the glow on the lava's banks is subtle.
