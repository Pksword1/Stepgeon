# V3: Biome looks

## Why

Iteration 8 gave the five biomes their own enemies and corridor colours, but the corridor is still the same square stone tube recoloured, the chest is a placeholder box, and the twelve new enemies are drawn as recoloured Rats, Goblins and Ogres (a Spore Bat and a Skeleton look like rats). Reaching a new biome is a milestone the player walked days for; it should look like a new place at a glance, and the enemy blocking the way should look like the creature the overlay names. This is the last item of the MVP timeline.

## What Changes

- **Each biome dresses the corridor its own way** (same geometry and camera, new detail drawn on the walls, floor and ceiling):
  - **Cellar:** brick courses with a few darker bricks, wooden ceiling beams, wall torches (today's light).
  - **Fungal Caves:** lumpy rock, moss along the foot of the walls, stalactites, lit by clusters of glowing mushrooms on the floor; spores drift in the air.
  - **Sunken Crypt:** big stone blocks, burial niches with skulls, shallow water on the floor with slow ripples, lit by green-flamed braziers.
  - **Magma Deep:** basalt columns with glowing cracks, a lava channel down the middle of the floor with floating crust, lit by the lava's heat; embers rise.
  - **The Abyss:** no ceiling (the walls rise into the dark), glowing violet seams between the floor tiles, runes on the walls, lit by floating wisps; motes drift.
  The repeats ("Cellar II" from floor 51) look like the first round.
- **Chests are drawn properly:** a domed lid, planks, metal bands and a lock, in the biome's materials (oak and iron in the Cellar, mossy wood and copper in the Caves, stone and bronze in the Crypt, black iron and gold in the Magma Deep, bone and violet in the Abyss). Opening it tips the lid back, light spills out and coins glint.
- **Every enemy type gets its own figure** (still sized by its role): Rat, Spore Bat (hovering, wings beating), Skeleton (bones and a sword), Fire Imp (horns, wings, tail), Shade (a drifting shadow with two eyes); Goblin, Myconid (a walking mushroom), Ghoul (hunched, long claws), Salamander (upright lizard, spiked back, lashing tail), Horror (tentacles and a crown of eyes); Ogre, Cave Troll (stooped, tusks, mossy shoulders), Wraith (hooded floating robe), Magma Golem (rock blocks with lava cracks), Devourer (a round maw ringed with eyes). Rat, Goblin and Ogre keep today's look.
- Animated details (flicker, ripples, drifting motes, wing beats, lava pulse) move while the corridor is playing and hold still at rest, like today's torches, so the app draws nothing while idle.

Preview (web build of the prototype: each biome walking, its three enemies and its chest): `/mnt/project-files/v3-biome-looks/biome-looks.png` in the project files.

**Gameplay:** no. Only the picture changes; the rules, numbers and the card do not. `npm run sweep` before and after must be identical. The playtest checks the look and that the corridor still plays smoothly in the emulator (more shapes per frame).

**Native code:** none (Skia is already in the dev build). Ships as an EAS Update to the development channel, and the emulator's current local dev build can load it.

**Out of scope:** image or pixel-art sprites, new enemy attack animations (enemies still recoil and flash as today), a different look for the repeated biomes, a biome title card on the stairs, stairs or doors drawn in the corridor, sound, and any rule change.

**Choice to confirm (my pick):**
- Include the twelve new enemy figures in V3. The roadmap line only names wall textures and chests, but the iteration 8 playtest logged the recoloured rats for "V3 art", and new walls with old enemy shapes would look half done. The alternative is walls and chests only, with enemy figures after the MVP.

## Capabilities

### Modified Capabilities
- `corridor-view`: the corridor is dressed per biome (texture, light, drifting motes), chests are drawn in the biome's materials, and each enemy type has its own figure.

## Impact

UI side only, in `src/corridor/`: the biome look table gains a texture, light, motes and chest look per biome and a figure per enemy type; the drawing gains the per-biome dressing, the chest and the fifteen figures. No change in `src/game/`, no save change. Tests for the look tables (every biome has a texture, light and chest; every enemy type has its own figure). Prototype: `/mnt/project-files/v3-biome-looks/biome-looks-prototype.patch` in the project files.

## As built (2026-12-17)

- Sam approved as proposed, enemy figures included.
- Built from the prototype. `npm run sweep -- --short` is identical before and after (no rule change). Native code: none.
