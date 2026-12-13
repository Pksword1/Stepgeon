# Iteration 0: Foundations

## Why

Iterations 1 to 9 of the MVP roadmap need randomness, several enemy types and a "While you walked" card that survives a relaunch, and the research found pacing problems that only show after a month. This change lays those foundations and gives the simulator the columns to measure the seven new pacing targets, without changing how the game plays.

## What Changes

- **"While you walked" card is saved and adds up.** The card is stored in the save, so closing the app no longer loses it. Every sync with new steps adds to the card (steps, floors, enemies, gold, blackouts) until the player taps "Got it" to clear it; the card says since when it counts. Prestige still clears it.
- **Seeded random numbers in the save.** The save holds a random-number state. A new game gets a random seed; older saves get one when migrated. Nothing uses it yet (gear, dodge, crit and loot will), and drawing a number is pure, so the same save and steps always give the same result.
- **Enemy stats as data.** Enemies come from a list of enemy types (name, HP, Attack and gold, each as a multiplier on the floor's numbers) and each floor says which type stands at each spot. There is one type, the Goblin, at ×1 on every stat in every spot, so every number stays exactly as today.
- **Seven new pacing targets** in the pacing spec (record cadence, depth per run, climb-back, dead-step share, walk-back, every stat matters, walker spread), from the research doc.
- **Simulator measures them.** `npm run sweep` keeps today's 45-day lines unchanged and adds a 90-day block with one column per target, alternative buy policies (never Attack, never HP, never Speed), and walk-back steps plus distance to floor 1's first enemy on days 30, 60 and 90.
- Save version 3 → 4 (adds the card and the random state). Older saves migrate with no progress lost.

**Gameplay:** no rule or number changes, so every existing target stays where it is; the before/after sweep must match exactly. The card is a visible UI change, so it still gets a short playtest (in the emulator, per Sam's rule until the MVP is finished). New targets: the seven above. Main is expected to miss several of them today (record cadence, dead-step share, walk-back, likely depth per run at 3,500); they are recorded as baselines here and fixed in later iterations, not in this one.

**Native code:** none. No new package or app.json change, so the fingerprint stays the same and the existing dev APK picks it up as an EAS Update.

**Out of scope:** any balance change (the floor and Speed growth retune is proposed for iteration 1), using the random numbers for anything, more than one enemy type, showing enemy names on screen, the corridor view, and a "what this upgrade changes in steps" hint in the shop.

## Capabilities

### New Capabilities
- `randomness`: seeded, saved random numbers that later systems draw from, reproducible from the save.

### Modified Capabilities
- `delve`: enemies come from enemy types; the While-you-walked card is saved and adds up across syncs until dismissed.
- `save-data`: version 4 adds the card and the random state; migration from versions 1 to 3.
- `pacing`: seven new targets, a 90-day sweep and alternative buy policies; playtests run in the emulator until the MVP is finished.

## Impact

Game logic (enemy lookup, report merging, random numbers, save format and migration), the main screen's card and the game hook, the simulator and sweep scripts, and their tests. No new dependencies.
