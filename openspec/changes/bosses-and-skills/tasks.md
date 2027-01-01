# Tasks

## 1. Bosses

- [ ] 1.1 Balance: five boss types, boss loot odds, 17% deep growth; tests for the table and for floors 10, 20 and 60
- [ ] 1.2 The boss stands at the 10th floor's last spot until beaten in the run; tests: before, after, after prestige, a repeated biome
- [ ] 1.3 Wounds kept through a blackout; tests: the next fight starts at the HP left, swing timing starts over, prestige clears them
- [ ] 1.4 Reward: gold, a Rare or Epic item, a sure logbook entry; tests for each, and for a mutual knockout

## 2. Skills

- [ ] 2.1 Learning by floor and by first boss win, one slot then two, filling an empty slot; tests for each milestone, also halfway through a walk
- [ ] 2.2 Equipping: known skills only, no doubles, charge back to 0; tests for each
- [ ] 2.3 Charging while walking, fighting and opening a chest, up to the limit; blackout keeps charge, prestige clears it; tests for each
- [ ] 2.4 The five effects and their order with crit, armor, dodge and each other; a test per scenario in the skills spec
- [ ] 2.5 Bulk equals step by step: 20,000 steps at once and 7 at a time, with a boss beaten, a skill learned and a potion ending on the way; test for state, report and timeline

## 3. Save, report and screens

- [ ] 3.1 Save version 16 with migration; tests: both version 15 scenarios, an unknown skill in a save
- [ ] 3.2 Report and card lines for bosses and skills; tests: adding up, a boss still standing, none
- [ ] 3.3 Gear screen: slots, known skills with effect and charge, the next skill; check in the web preview
- [ ] 3.4 Corridor: a larger, crowned boss, its HP left, the skill's name when it fires; playback tests and a check in the web preview for all five bosses
- [ ] 3.5 `CLAUDE.md`, `roadmap.md` and `decisions.md` updated to match the code

## 4. Pacing and playtest

- [ ] 4.1 Simulator equips skills; the sweep prints the boss columns and the skill pairs; tests for the new columns
- [ ] 4.2 Run `npm run sweep` (and `npm run simulate` for detail); record before and after for 3.5k, 7k and 12k in `sweep.md`
- [ ] 4.3 Confirm the targets in this change's pacing spec hold, or update them with the reason
- [ ] 4.4 Playtest on Sam's phone for at least a few real walks (new local release APK on the PC): the save loads, a boss is fought, its wounds stay, a skill is swapped and seen firing
- [ ] 4.5 Playtest note in this file (what felt right, what felt off); Sam ticks the playtest
- [ ] 4.6 `npm run check` passes

## Workflow follow-up

- Start the build only after Sam approves this proposal and `hometown-core` is playtested and archived
