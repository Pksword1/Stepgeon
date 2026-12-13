# Tasks

## 1. Timeline

- [x] 1.1 Record a capped, in-order segment list (walk, fight with start tick and outcome, stairs, blackout) alongside `applySteps`, without changing its results; verify with unit tests: segments add up to the credited steps, a fight split across two calls continues its ticks, a blackout and a mutual knockout, the cap and dropped count, and `applySteps` results identical with and without recording

## 2. Corridor view

- [x] 2.1 Add `@shopify/react-native-skia` with `npx expo install` (web: load CanvasKit before the screen renders; flat fallback panel if it fails)
- [x] 2.2 Corridor renderer (blocks, torches, darkness, hero, Rat/Goblin/Ogre, overlay) and idle pose from the saved state; check in the web preview
- [x] 2.3 Player: live and replay rate tables, the 6-second budget with the skip fade, the walk kept before a fight, queueing, tap to skip; unit-test the pure planning part (which segments are kept, durations, the skip label, enemy swing ticks shown)

## 3. Live sync

- [x] 3.1 Sync every 15 seconds while the app is active, stopped in the background; hand each sync's timeline to the view, as live or replay by the rules in the spec; test the hook's live/replay choice

## 4. Pacing and playtest

- [x] 4.1 Run `npm run sweep` on main and on this branch for 3,500, 7,000 and 12,000 steps and record in `sweep.md` that they are identical
- [x] 4.2 Confirm no pacing target moved (no pacing spec change)
- [x] 4.3 Merge; build a new dev client in the emulator (native change), credit a few walks with Health Connect Toolbox: a long walk with the app closed (replay, skip fade, tap to skip), steps written while the app is open (live within 15 s), an Ogre fight, a blackout; run the cloud `build-dev-apk.yml` for the phone
- [x] 4.4 Write a short playtest note in this change (Sam ticks the playtest)
- [x] 4.5 `npm run check` passes

Notes: Skia 2.x builds paths with `Skia.PathBuilder` (paths are immutable). The corridor is drawn on the JS thread with requestAnimationFrame into a Skia picture held in a Reanimated shared value; fine for this simple scene, and worklets can take over if it stutters on the phone. Web preview: `npm run web` copies `canvaskit.wasm` into `public/` (gitignored). 2.2 checked in the web preview with 3 × 1,000 fake steps from a fresh save: the card shows on top, the corridor replays under it ("REPLAY · TAP TO SKIP", a Rat fight, a Goblin walking up, "Goblin · hits every 2 steps") and settles on floor 3. Timeline and playback planning are covered by unit tests (21 new).

## Playtest note (emulator, 2026-12-13)

Stepgeon_API36 emulator, dev client built locally on Sam's PC from main at bf71d9b (PR 14). `npx expo run:android` built first time (Gradle 2 min 15 s, Skia compiled its native code). Steps written with Health Connect Toolbox.

- Main screen: the corridor sits between the While-you-walked card and the floor card, hero from behind, "FLOOR n" overlay.
- Replay: the card showed the new totals at once; the corridor showed "REPLAY · TAP TO SKIP", a sped-up walk, floor 3 → 4 and a Rat fight, finishing in about 5 to 6 s.
- Tap to skip: one tap mid-fight with a Goblin jumped straight to the resting view.
- Live: with Stepgeon and the Toolbox in split screen, 15 steps written while the app was open walked forward about 10 s later for about 7 s (walking pace); floor progress rose by exactly 15 × Speed 1.29.
- Blackout: 2,000 steps at HP 32 gave "Blacked out once · Now on floor 1"; replay about 6 s.
- No red boxes, crashes or JS errors.

Felt off, fixed in the follow-up PR:
- A blackout inside the skipped start of a replay showed as "Floor 4 → 1", which reads as walking back up. The fade now says "Blacked out on floor 4" (or "… · floor 1 → 2" if the hero got further).
- The enemy's line ("Rat · hits every step") only showed during the short replay fight, so it often appeared as the Rat faded out. It now shows once the enemy is within 4 blocks, while it walks up.
- Enemies stood half behind the hero's sword and the Rat was easy to miss: the hero moved left, enemies nearer the middle, the Rat drawn 1.5× larger.
- The canvas redrew every frame at rest (830 frames in a mostly idle 31 s). It now draws one still frame at rest and only animates while something plays (torches flicker only then).

Still to judge on a real phone after the MVP: smoothness (the emulator's software GPU flagged most frames as janky at a 17 to 18 ms median), and the hero's lunge and red tint, which stills at about 1 per 0.7 s did not catch.
