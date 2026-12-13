# Tasks

## 1. Gear and chests

- [ ] 1.1 Add slots, the chest item list (materials, Sword / Maul, armor pieces, growth, caps, crit multiplier) to `balance.ts` and a pure `gear.ts`; verify with tests for the first four chests, the floor 13 chest, names past the material list, and gear stats adding up with caps
- [ ] 1.2 Open each floor's chest once per run in `delve.ts` and put the item on (the old one to the bag); verify with tests for first clear, replacing, no chest after a blackout, chests again after prestige, and the report's items
- [ ] 1.3 Swapping from the bag (`wearItem`); verify with tests (swap back, unknown item ignored)

## 2. Combat stats

- [ ] 2.1 Fights roll dodge and crit per swing from the saved random state (hero's swing first), armor takes a flat amount off each enemy hit down to 0, the weapon sets the hero's swing; verify with tests for every scenario in the delve and randomness deltas, including bulk = step by step with dodge and crit on both sides and a fight split across serialize / deserialize
- [ ] 2.2 Enemy dodge and crit (Rat 10% dodge, Goblin 10% crit) and the enemy growth retune; update balance and enemy tests

## 3. Save, prestige, card

- [ ] 3.1 Save version 6 (worn gear, bag, card items) with migration from versions 1 to 5 and slot checks; verify with migration and corrupt-save tests
- [ ] 3.2 Prestige clears gear and the bag; verify with a test
- [ ] 3.3 The card lists items found (first three names, then "+N more"); merge test

## 4. Screens

- [ ] 4.1 Gear screen (Expo Router route): four slots with each item's stats, the bag, tap to wear; a Gear button on the main screen; Armor, Dodge and Crit on the hero card; verify in the web preview with fake steps

## 5. Pacing and playtest

- [ ] 5.1 Walk-back measured to the frontier, and the armor-reach check, in the simulator and sweep; test both
- [ ] 5.2 Run `npm run sweep` on main and on this branch and record both for 3,500, 7,000 and 12,000 steps in `sweep.md`
- [ ] 5.3 Confirm which pacing targets hold and which still miss; update the pacing spec's "currently" numbers in this change if they moved
- [ ] 5.4 Merge to main (EAS Update to the development channel; no native change) and playtest in the Android emulator: credit a few walks' worth of steps with Health Connect Toolbox, check that chests show on the card, the Gear screen swaps items, a Maul swings every 3rd step, and armor shows on the hero card
- [ ] 5.5 Write a short playtest note in this change (Sam ticks the playtest)
- [ ] 5.6 `npm run check` passes
