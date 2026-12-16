# V2: Gear on the hero

## Why

Gear is most of what a run collects (four slots, ten materials, three rarities, sets), but the corridor always draws the same hooded hero with a steel sword. Sam's visual direction (2026-12-13) is that equipped weapons and armor show on the hero. Seeing the Wooden Sword turn into a Copper Maul, or a Dragon set start to glow, makes a drop feel like something the hero now carries, at a glance and with no screen to open.

## What Changes

- **The hero is drawn in what they wear.** Each slot has a bare look and a gear look:
  - **Weapon:** bare fist (a punch on each swing), **Sword** (blade held over the shoulder, a quick swing every step) or **Maul** (long haft, heavy head, a big overhead swing on its 3rd-step hits).
  - **Head:** the cloth hood, or a **Helm** (dome, rim band, crest ridge).
  - **Body:** a cloth tunic, or **Mail** (ringed sleeves and pauldrons).
  - **Feet:** cloth wraps, or **Boots**.
- **Materials look different.** One colour pair per tier: Wooden brown, Copper orange, Bronze gold-brown, Iron grey, Steel blue-steel, Silver near white, Mithril pale cyan, Runed dark steel with glowing cyan runes, Obsidian black-violet, Dragon crimson with gold and ember glow. Tiers past Dragon ("Dragon +1") keep the Dragon look.
- **Rarity shows as trim.** Rare pieces get a blue trim and gem, Epic pieces a violet trim and gem, a soft glow that pulses while the corridor plays, and a plume on an Epic Helm.
- **Sets show on the cape.** Two or three armor pieces of one material put an emblem on the back of the cape in the set theme's colour (Keen gold, Guard blue, Swift green): dim with 2 pieces, bright and glowing with 3.
- **The whole hero is in view, a little smaller.** Boots only show if the feet do, so the hero now stands as a full figure in the lower left of the corridor instead of the big head-and-shoulders close-up, and each walking step lifts the left and right foot in turn.
- **Gear changes show when they happen.** During live play and a replay the hero starts in the gear worn when the steps began. When a drop or a chest's item goes on, the hero changes into it at that moment with a short shine and the line "Put on Iron Maul". Gear changed on the Gear screen, by crafting or from a Head Start shows at once. If the replay skips the part where the gear changed (the "Floor 3 → 7" fade), the hero comes out of the fade in the new gear.

Preview (web build of the prototype, 12 loadouts from a bare hero to Epic Dragon): `/mnt/project-files/v2-gear-on-hero/hero-looks.png` in the project files.

**Gameplay:** no. Only the picture changes; the rules, numbers and the card do not. `npm run sweep` before and after must be identical. The playtest checks the look.

**Native code:** none (Skia is already in the dev build). Ships as an EAS Update to the development channel, and the emulator's current local dev build can load it.

**Out of scope:** biome wall textures and proper chest art (V3), a hero picture on the Gear screen, choosing the cape colour or other cosmetics, new item kinds, enemy art, sound, pixel-art or image sprites, and any rule change.

**Choices to confirm (my picks):**
- Full figure, a bit smaller, so boots show (the alternative keeps today's big close-up and leaves boots off the picture).
- The hero changes gear at the moment it went on during a replay (the alternative shows today's gear for the whole replay, which is simpler but puts the new sword in the hero's hand before it dropped).

## Capabilities

### Modified Capabilities
- `corridor-view`: the hero wears the equipped gear (per slot, material, rarity and set), steps alternate feet, and gear changes play in order.

## Impact

UI side only: the hero's drawing and a gear-look table next to the biome and enemy looks in `src/corridor/`, the playback's step and gear-change events, and the corridor component. In `src/game/` the timeline (never saved) gains a "put on" entry with the gear worn after it, recorded where a found item is kept; no save change. Tests for the gear-look table, the timeline entry and the playback. Prototype of the drawing: `/mnt/project-files/v2-gear-on-hero/hero-look-prototype.patch` in the project files.

## As built (2026-12-16)

- Sam approved as proposed (full figure so boots show, gear changes mid-playback).
- Built as proposed. A gear change plays for 1 s live and 0.5 s in a replay; the hero switches into the new piece at the height of the shine.
- Sweep identical to main (`sweep.md`). Native code: none.
