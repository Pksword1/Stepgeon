# Design: V1 corridor view

## Drawing: Skia

Options were Skia (`@shopify/react-native-skia`), `react-native-svg`, or plain Views animated with Reanimated (no new native code). Plain Views can't draw the slanted wall and floor quads of a perspective corridor without hacks, and V2/V3 need sprites and wall textures. SVG redraws through the React tree each frame. Skia draws paths, gradients and (later) images and shaders on the UI thread and is driven straight from Reanimated shared values, which the app already has. Cost: one native package, so new dev APKs. On the web preview Skia runs on CanvasKit (WASM), loaded before the screen renders.

## Renderer

A simple projection, not a raycaster: the corridor is a tube of 1-unit stone blocks (2 wall rows, 2 floor tiles across, ceiling), drawn far to near with distance shading, darkness at about 9 blocks. Camera position along the corridor = a float; its fraction scrolls the seams. Enemies are billboards placed at a corridor distance. Everything is polygons, ellipses and gradients built from numbers (same as the mockup), so it is easy to swap for sprites later.

## Timeline

`applySteps` keeps resolving in bulk. An optional recorder collects segments as it goes: `walk(steps, enemyAhead?)`, `fight(type, ticks, swing, outcome: won | lost | ongoing)`, `stairs(floor)`, `blackout`. A fight that continues from the previous sync is one `fight` segment with its starting tick, so swings still land on the right ticks. The list is capped (last 200 segments, with a count of the ones dropped) so a month of steps stays cheap. It lives only in memory, next to the sync result; it is never saved, so the save version does not change.

## Player

One player for live and replay, with two rate tables:

| | Step | Combat tick | Shown per walk / fight | Stairs | Blackout |
| --- | --- | --- | --- | --- | --- |
| Live | 0.5 s | 0.5 s | all | 1.2 s | 1.6 s |
| Replay | 0.13 s | 0.2 s | at most 8 bobs / 5 swings | 0.7 s | 1.1 s |

A sync result whose steps would take more than 15 s live (more than about 30 steps), or that arrives on open or return to foreground, is played as a replay with a 6-second budget: keep the newest segments that fit, always with the walk leading into a fight, and replace the rest with one fade naming the floors skipped. A tap skips to the end. New results arriving during playback are queued (live) or restart the replay from the current final state (replay). The player only touches what is drawn; game state is already final.

## Live sync

`useGame` starts a 15-second interval when the app is active and clears it on background. Each tick runs the normal `syncSteps` (one sync at a time, failures only delay steps). 15 s is a constant in the hook; Health Connect's foreground read limits are far above 4 syncs a minute of 2 to 3 day reads.

## Risks

- Health Connect only has the steps once the step app writes them (Samsung Health writes in batches), so "live" may arrive in bursts on a real phone. The emulator test uses Health Connect Toolbox.
- Skia on web adds a WASM download to the preview; if it misbehaves the web preview shows a flat fallback panel instead.
