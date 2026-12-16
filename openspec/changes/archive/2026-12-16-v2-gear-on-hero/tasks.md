# Tasks

## 1. Gear looks

- [x] 1.1 Gear-look table: colours per material tier (Wooden to Dragon, last look past it), trim per rarity, emblem colour per set theme; the hero's look from the equipment (piece per slot, set and piece count); tests: every material has a look, "Dragon +2" uses Dragon's, an empty slot is bare, a corrupt id is bare, 2 and 3 set pieces, rarity trim
- [x] 1.2 Draw the hero from the look: full figure, fist / Sword / Maul with their own swing, hood or Helm, tunic or Mail, wraps or Boots, rarity trim and Epic glow, set emblem; check every material and rarity in the web preview

## 2. Playback

- [x] 2.1 Walking steps alternate feet; test
- [x] 2.2 Timeline "put on" entry when a found item is worn (drop or chest), carrying the gear worn after it; none when it goes to the bag or is sold; the capped timeline knows the gear worn where it starts; tests (auto-equip on and off, a chest item, a capped timeline)
- [x] 2.3 Playback starts in the gear worn when the steps began and changes at each "put on" with a shine and "Put on <item>"; a skip fade comes out in the gear worn at that point; at rest the saved gear; tests
- [x] 2.4 `npm run sweep` before and after identical (no rule change)

## 3. Playtest

- [x] 3.1 Playtest in the Android emulator: a bare hero after a prestige with no Head Start, the Head Start kit, a drop going on during a replay and during live play, a Gear screen swap, a Maul swing, a set emblem
- [x] 3.2 Playtest note in this file (what looked right, what looked off); Sam ticks the playtest (signed off 2026-12-16)
- [x] 3.3 `roadmap.md` (V2 done) and `decisions.md` updated
- [x] 3.4 `npm run check` passes

## Playtest note (2026-12-16, Android emulator, main at c1c001c)

- Right: the full-figure hero matches the Gear screen piece by piece; a replay showed "Put on Iron Helm" and the helm changed at that moment (the Wooden set emblem went away with it); feet alternate in live play; a Gear screen swap shows at once; the set emblem is dim at 2 pieces and glows at 3; the bare hero has hood, cloth, wraps and a fist. Nothing overlaps the enemy.
- Off, fixed after the playtest: Wooden, Copper and Bronze were three similar browns (now dark wood, bright copper orange, brassy gold); the "Put on" shine was too faint for a 6 s replay (now a full glow plus a widening ring of light, 0.7 s in a replay); at a smaller display size (density 280, a short wide card) the hero was cut off at the chest. The picture is now recorded with the corridor's exact bounds.
- Not confirmed on camera: the Maul's overhead swing (about 0.2 s, between screenshots).
- Older, not V2: the "While you walked" card also appears for live syncs and pushes the corridor down; the Spore Bat uses the rat shape (V3).
- Recheck on PR 46 (8f58023): at density 280 the whole hero, boots included, fits in the card; Copper (orange-red), Bronze (brassy gold) and Wooden (dull brown) are easy to tell apart; "Put on Iron Maul" shows a clear glow and widening ring for about 0.7 s. The cape hides most of the Mail, so a Mail's material shows on the shoulders and arms only.
