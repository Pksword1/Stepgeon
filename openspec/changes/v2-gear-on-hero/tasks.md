# Tasks

## 1. Gear looks

- [ ] 1.1 Gear-look table: colours per material tier (Wooden to Dragon, last look past it), trim per rarity, emblem colour per set theme; the hero's look from the equipment (piece per slot, set and piece count); tests: every material has a look, "Dragon +2" uses Dragon's, an empty slot is bare, a corrupt id is bare, 2 and 3 set pieces, rarity trim
- [ ] 1.2 Draw the hero from the look: full figure, fist / Sword / Maul with their own swing, hood or Helm, tunic or Mail, wraps or Boots, rarity trim and Epic glow, set emblem; check every material and rarity in the web preview

## 2. Playback

- [ ] 2.1 Walking steps alternate feet; test
- [ ] 2.2 Timeline "put on" entry when a found item is worn (drop or chest), carrying the gear worn after it; none when it goes to the bag or is sold; the capped timeline knows the gear worn where it starts; tests (auto-equip on and off, a chest item, a capped timeline)
- [ ] 2.3 Playback starts in the gear worn when the steps began and changes at each "put on" with a shine and "Put on <item>"; a skip fade comes out in the gear worn at that point; at rest the saved gear; tests
- [ ] 2.4 `npm run sweep` before and after identical (no rule change)

## 3. Playtest

- [ ] 3.1 Playtest in the Android emulator: a bare hero after a prestige with no Head Start, the Head Start kit, a drop going on during a replay and during live play, a Gear screen swap, a Maul swing, a set emblem
- [ ] 3.2 Playtest note in this file (what looked right, what looked off); Sam ticks the playtest
- [ ] 3.3 `roadmap.md` (V2 done) and `decisions.md` updated
- [ ] 3.4 `npm run check` passes
