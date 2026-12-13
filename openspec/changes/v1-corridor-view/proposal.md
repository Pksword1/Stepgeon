# V1: Corridor view

## Why

Today the app answers "what happened while I walked?" with numbers only. Sam's visual direction is an over-the-shoulder hero in a square, early-3D stone corridor: each step is a small bob and a stride forward until something blocks the way. Seeing the hero walk, meet a Goblin and trade blows makes a walk feel like a delve, and it is the stage that gear on the hero (V2) and biome looks (V3) build on.

## What Changes

- **A corridor view at the top of the main screen** (about 360 × 300, above the floor card). Square stone corridor with floor tiles, a darker ceiling, wall torches and darkness at the far end; the hero seen from behind, lower left (hood, cape, shoulders, sword). Placeholder vector art drawn in code; no image files. The current enemy type (Rat, Goblin, Ogre) stands in the corridor when it is close or blocking the way. A small overlay shows the floor and, during a fight, the enemy's name and swing ("Goblin · hits every 2 steps").
- **Each step looks like a step.** A walking step is one bob and one stride forward (the wall seams and torches slide past). A combat tick is a lunge and the enemy flashing; the enemy's swings land on its own ticks, so an Ogre visibly hits every 4th step. Beating an enemy fades it out; the stairs fade to the next floor ("Floor 4"); a blackout fades to black and back at floor 1 ("Blacked out").
- **Live while the app is open.** While the app is in the foreground it also syncs every 15 seconds, so steps that reach Health Connect while you look are played at walking pace (about two steps a second). Nothing runs in the background; the timer stops when the app leaves the foreground.
- **Sped-up replay on the next open.** When a sync credits steps that were walked while the app was away, the corridor replays them in order in at most 6 seconds: each stretch of walking is a few quick bobs, each fight a few quick swings, every floor change and blackout shown. If the walk does not fit, its start is skipped with one fade ("Floor 3 → 7") and the most recent part plays. A tap on the corridor skips to the end. The While-you-walked card, gold and stats show the final result at once, as today; the replay is only a picture of how you got there.
- **Idle**: when nothing is playing the hero stands still (torches flicker), at the right spot for the saved state: walking, or facing the enemy mid-fight.
- The game rules do not change. The delve also produces a short, capped list of what happened in order (walked N steps, fought a Goblin and won after 9 ticks, took the stairs, blacked out) for the view to play; it is not saved.

Mockup (placeholder art, interactive): https://claude.ai/artifact/AUxh72AMM2ws6sP9s9VRjt

**Gameplay:** what the player sees after a walk changes, the rules and numbers do not. No pacing target moves; `npm run sweep` before and after must be identical, and the playtest checks the look and feel.

**Native code:** yes. Adds `@shopify/react-native-skia` (2D drawing on a GPU canvas, the version Expo SDK 58 lists). The runtime fingerprint changes, so the emulator needs a new local dev build (`npx expo run:android`), and the cloud dev APK on Sam's phone must be rebuilt (`build-dev-apk.yml`) before the phone can load this or any later update. Until then the phone keeps running the last compatible update.

**Out of scope:** gear drawn on the hero (V2), biome colours and wall textures, chests and events in the corridor (V3 and later), sound, haptics, pixel-art or image sprites, changing the While-you-walked card, and any rule change.

## Capabilities

### New Capabilities
- `corridor-view`: how the corridor shows the delve: per-step walking and combat, live play while open, the capped sped-up replay, skipping, and idle.

### Modified Capabilities
- `step-sync`: also syncs every 15 seconds while the app is in the foreground.

## Impact

New native dependency (Skia; web preview loads its CanvasKit build). New view component and replay player in `src/` (UI side), a pure timeline recorder next to `applySteps` in `src/game/`, the 15-second foreground sync in `useGame`, tests, and a new dev APK.
