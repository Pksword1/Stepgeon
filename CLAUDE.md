# Stepgeon

An Android-first (cross-platform later) incremental dungeon-delving RPG. **Real-world steps power offline progress.** The player walks, and the hero delves while they do. When the app opens, it reads the steps taken since the last sync and turns them into floors cleared, gold and loot.

Also read `AGENTS.md`: it is Expo's own guidance for this SDK (use versioned docs, `npx expo install`, CNG rules).

## Design pillars
- **No screen time while walking.** This is the opposite of Pokémon GO: the phone stays in a pocket. All progress happens on the next app open.
- **Glanceable.** Opening the app should answer "what happened while I walked?" in a second (the "While you walked…" card).
- **No background service.** There are no background step tracking jobs. Health Connect already records steps, and we read the aggregate on open/foreground (and every 15 s while the app stays in the foreground, so the corridor can show steps live).
- **Steps are never lost.** A failed sync does not advance `lastSyncAt` or the step ledger, so the steps are only delayed. Steps that reach Health Connect late (Samsung Health writes in batches, with the original timestamps) are still credited, because today and yesterday are re-read in full on every sync.

## Current loop (keep it tiny)
Each real step is one tick: it moves the hero forward by **Speed** floor units, or, while an enemy blocks the way, is one tick of combat. The hero swings every tick (dealing **Attack**) and each enemy type swings on its own timer (Rat every tick, Goblin every 2nd, Ogre every 4th), counted from the fight's first tick. Floors come in biomes of 10 (Cellar, Fungal Caves, Sunken Crypt, Magma Deep, The Abyss, then they repeat as "Cellar II" …), each with its own three enemy types (quick, middle, heavy), three line-ups, loot tables and corridor colours. Beating an enemy pays gold; **HP** never heals, and at 0 the hero blacks out back to floor 1 (gold and upgrades kept). If both fall on the same step the hero gets the gold, then blacks out. Gold buys Attack / HP / Speed upgrades. Beaten enemies drop gear from their type's loot table (quick 20%, middle 30%, heavy 75%; weapon, head, body, feet in the floor's tier; Common / Rare / Epic with fixed stats); each floor start has a 25% chance of a treasure chest (1 step to open: gold and an item). Duplicates sell for gold, and a full bag (30) sells its weakest. A better drop (higher tier, or same tier and rarer) goes straight on unless auto-equip is off in Settings; gear is the only source of armor (flat, no minimum hit), dodge and crit, all rolled per swing from the saved seed. Helm, Mail and Boots of one material form a set: 2 or 3 pieces give the set's bonus (themes cycle down the tiers: Keen +dodge/crit, Guard +armor %, Swift +Speed %; never HP). Gear is kept on blackout and lost on prestige (back to the Head Start kit). Reaching floor 10 unlocks **prestige**: gold, upgrades and position reset (the logbook and the Hometown stay) for prestige points (scaling with the deepest floor) that buy permanent upgrades (Might, Vigor, Stride, Greed add up per level; Legacy multiplies Attack, HP and Speed per level, compounding; Head Start's 3 levels start every run with a Wooden Sword, the Wooden armor set, then a component pouch). From floor 11 on enemies get another 15% tougher per floor. The **Hometown** opens at floor 2: Homestones (1 per 500 steps, 1 per new deepest floor of the run) build a Farm, a Stove and more plots; herbs grow and potions brew by the clock, and a drunk potion boosts Attack or Speed for 2,500 steps (never heals). Design plan: https://claude.ai/artifact/XxBmwCJZpikTioCcCXaZfN

## Changing the game: OpenSpec
Behavior changes go through [OpenSpec](https://github.com/Fission-AI/OpenSpec) (CLI: `npx openspec`, skills in `.claude/skills/openspec-*`).
- `openspec/specs/` are the living specs: how the game works today (delve, upgrades, prestige, step-sync, save-data, pacing, randomness). Read the relevant one before changing behavior.
- New work starts as a change (`/openspec-propose`): proposal, spec deltas, tasks in `openspec/changes/<name>/`. Sam approves the proposal before code is written; then `/openspec-apply-change`, and `/openspec-archive-change` once it has shipped and been playtested.
- Gameplay changes always end with pacing sim numbers (`npm run sweep`, targets in `openspec/specs/pacing/spec.md`) and a playtest (in the Android emulator until the MVP timeline is finished, then on a phone). The rules for every artifact are in `openspec/config.yaml`.
- `openspec/roadmap.md` is the MVP iteration order (one OpenSpec change each).
- `openspec/decisions.md` logs what was decided and rejected, and where the code still differs from the design plan.
- Bug fixes, tooling and docs that don't change behavior can skip OpenSpec.
- `.claude/skills/openspec-*` are committed as plain copies (not symlinks) so they work on the Windows clone. After upgrading the CLI, run `npx openspec update` and replace any symlinks it creates with copies.

## Architecture
```
src/app/            Expo Router routes only (_layout.tsx, index.tsx, gear.tsx, logbook.tsx, hometown.tsx, settings.tsx). UI, no game rules.
src/game/           Pure, deterministic game logic. NO React / React Native imports.
  balance.ts        Every tuning number and formula lives here (DEFAULT_BALANCE; functions take an optional Balance for the sim).
                    Enemy types (name + HP/attack/gold multipliers) and the biomes (floorsPerBiome, each biome's line-ups) are data here too;
                    biomePlace / biomeName / enemyTypeId find a floor's biome and the type at each spot.
  delve.ts          applySteps(state, steps) -> { state, report }: walking, combat on swing timers, blackout (resolved in bulk, same result as step by step).
                    applyStepsWithTimeline also returns the timeline (timeline.ts): walk / fight / chest / equip (gear put on) / stairs / blackout segments, capped, never saved
  gear.ts           item kinds, tiers and rarities (ids like "maul:3", "maul:3:rare"), loot tables, armor sets (wornSet, set bonus inside gearStats), gearStats, gainItem (keep or sell) / wearItem (Gear screen)
  upgrades.ts       canBuyUpgrade / buyUpgrade (attack, hp, speed); spendAllGold (cheapest first, also the sim's policy)
  prestige.ts       canPrestige / prestige / buyPermanent / buyPermanentMax; headStartKit (what a run starts with; a level bought pays out at once);
                    prestigeHint (5,000 steps with no new deepest floor in the run, counted as state.stepsSinceDeeper)
  hometown.ts       Homestones, buildings, crops, brewing and potions (all kept through prestige). Clock rules take `now` in ms; potions wear off per step,
                    and resolveSteps splits a walk where one ends. collectTown runs on every sync
  report.ts         the saved "While you walked" card: addToWalkReport (adds up syncs) / dismissWalkReport
  rng.ts            seeded random numbers (Mulberry32, one uint32 saved as state.rng); nextRandom(state) -> { value, state }
  simulate.ts       seeded pacing simulator (`npm run simulate -- --mean 7000 --days 30 [--policy no-speed]`; compare variants with
                    `npm run sweep`, which prints the 45-day targets, a 20-seed 7,000-step second-climb line and a 90-day block per long-run target; `--short` skips it)
  state.ts          initialState(b, seed), versioned serialize/deserialize(raw, newSeed) (v1-v14 saves migrate)
src/steps/          Step input
  StepSource.ts     interface (isAvailable, hasPermission, requestPermission, getStepsBetween)
  HealthConnectStepSource.ts   Android implementation (react-native-health-connect)
  FakeStepSource.ts            in-memory implementation for web preview + tests
  sync.ts           syncSteps(state, source, now): re-reads each local day from (day of lastSyncAt - 1) to today and credits the
                    increase over state.stepLedger[day]; days with no ledger entry count from lastSyncAt (or start of today). Capped at 30 days
  index.ts          getStepSource(): HC on Android, Fake elsewhere (HC is require()'d lazily)
src/corridor/       The corridor view (UI side; the only Skia code)
  playback.ts       pure: timeline -> timed plan (live at walking pace, or a replay capped at 6 s) and the view at any moment
  draw.ts           draws one frame with Skia (placeholder vector art; the hero in their worn gear)
  looks.ts          pure data: corridor palette per biome, shape + colours per enemy type, hero gear looks (heroLook: material colours, rarity trim, set emblem)
  CorridorCanvas.tsx  the component (rAF loop, overlay, tap to skip); CorridorView.web.tsx loads CanvasKit first
src/storage/        AsyncStorage persistence (gameStorage.ts)
src/hooks/useGame.ts  Glue (GameProvider in _layout, one game for every screen): load, sync on mount, on AppState 'active' and every 15 s while active, persist each change, hand each sync's timeline to the corridor
src/theme.ts        Colours
```

## Conventions
- Game logic is pure: no I/O, no `Date.now()`, no `Math.random()`. Pass `now` in; draw randomness from `state.rng` with `nextRandom` and keep the new state. Return new objects and never mutate.
- New balance numbers go in `src/game/balance.ts` as named constants.
- When the persisted shape changes, bump `STATE_VERSION` and handle migration in `deserialize`.
- Platform code goes behind an interface (like `StepSource`) with a fake for tests and the web.
- Tests live in `__tests__/` next to the code (`*.test.ts`). Every game rule and sync edge case gets a unit test.
- Use `@/…` imports (they map to `src/`). Install packages with `npx expo install` (with `EXPO_OFFLINE=1` if the Expo API is unreachable).
- Never hand-edit `android/` or `ios/` (they are generated with CNG). Configure through `app.json` plugins.

## Platform notes
- Health Connect: `READ_STEPS` permission and `minSdkVersion 26` (set with `expo-build-properties`). The plugin `react-native-health-connect` adds the rationale intent and activity-alias.
- Expo Go is **not** supported, because the app has native modules. Use the dev client build (`expo-dev-client`).
- The web preview uses `FakeStepSource`, with a "+1000 fake steps" button. `npm run web` copies Skia's `canvaskit.wasm` into `public/` first.
- Skia (`@shopify/react-native-skia`) draws the corridor. It is a native module: changing its version needs a new dev build.

## EAS
- Project: `@symboleft/stepgeon` (projectId `3da781fe-811a-45c0-abd3-8657687733ed`), Android package `com.symboleft.stepgeon`.
- `eas.json` profiles: `development` (dev client, internal APK, channel `development`) and `production` (AAB, channel `production`, auto-incremented version code).
- `runtimeVersion` uses the `fingerprint` policy, so OTA updates only reach builds with matching native code.
- Workflows in `.eas/workflows/`:
  - `build-dev-apk.yml`: manual (`npx eas-cli@latest workflow:run build-dev-apk.yml`)
  - `publish-dev-update.yml`: on push to `main`, publishes an EAS Update to the `development` channel

## Local vs away workflow
`docs/DEVELOPMENT.md` covers building on the Windows PC (`scripts/setup-android.ps1`, `npx expo run:android`) and the phone-only loop (merge to `main` publishes an EAS Update to the `development` channel). In a PR, say clearly when a change touches native code (new native package, `app.json` plugins/permissions, SDK bump): the fingerprint changes, so a new dev APK build is needed before the phone can load updates.

## Before every push
```bash
npm run check   # = npm run typecheck && npm run lint && npm test
```
All three must pass.
