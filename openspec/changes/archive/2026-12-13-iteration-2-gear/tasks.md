# Tasks

## 1. Items and drops

- [x] 1.1 Item kinds, material tiers, growth, drop chance, caps and crit multiplier in `balance.ts`, and a pure `gear.ts` (item ids like "maul:3"); verify with tests for the Wooden tier, the Iron Maul, names past the material list, unknown ids, and gear stats adding up with caps
- [x] 1.2 Drops on a kill in `delve.ts` (chance, then an even pick from the floor's pool minus what the hero owns); a better tier goes on, the rest to the bag; verify with tests for a drop, no duplicates, a full pool dropping nothing, deeper tiers, upgrade vs. bag, and the report's items
- [x] 1.3 Swapping from the bag (`wearItem`); verify with tests (swap back, fill an empty slot, an item not in the bag is ignored)

## 2. Combat stats

- [x] 2.1 Fights roll dodge and crit per swing from the saved random state (hero's swing first), armor takes a flat amount off each enemy hit down to 0, the weapon sets the hero's swing; verify with tests for every scenario in the delve and randomness deltas, including bulk = step by step with dodge, crit and drops, and a fight split across serialize / deserialize
- [x] 2.2 Enemy dodge and crit (Rat 10% dodge, Goblin 10% crit) and the retune (base HP 12, growth 26% / 22%); update balance and enemy tests

## 3. Save, prestige, card

- [x] 3.1 Save version 6 (worn gear, bag, card items) with migration from versions 1 to 5 and slot checks; verify with migration and corrupt-save tests
- [x] 3.2 Prestige clears gear and the bag; verify with a test
- [x] 3.3 The card lists items found (first three names, then "+N more"); merge test

## 4. Screens

- [x] 4.1 One game shared by every screen (a provider in the root layout); Gear screen (Expo Router route): four slots with each item's stats, the bag, tap to wear; a Gear button and Armor, Dodge and Crit on the hero card; the enemy line shows dodge and crit; verify in the web preview with fake steps

## 5. Pacing and playtest

- [x] 5.1 Simulator and sweep: walk-back to the frontier, items found in the first week, armor reach, no walker spread; test the new measures
- [x] 5.2 Run `npm run sweep` on main and on this branch and record both for 3,500, 7,000 and 12,000 steps in `sweep.md`
- [x] 5.3 Confirm which pacing targets hold and which still miss; update the pacing spec's "currently" numbers in this change if they moved
- [x] 5.4 Update `roadmap.md` (iteration 2 and 4 split, target 7 removed) and log the decisions in `decisions.md`
- [x] 5.5 Merge to main (EAS Update to the development channel; no native change) and playtest in the Android emulator: credit a few walks' worth of steps with Health Connect Toolbox, check that drops show on the card, the Gear screen swaps items, a Maul swings every 3rd step, and armor shows on the hero card
- [x] 5.6 Write a short playtest note in this change (Sam ticks the playtest)
- [x] 5.7 `npm run check` passes

## 6. Auto-equip setting (Sam's ask at playtest sign-off)

- [x] 6.1 Save version 7 adds settings (auto-equip, on by default; v6 saves migrate with it on); with it off every drop goes to the bag; kept through blackout and prestige; tests
- [x] 6.2 Settings screen (header button on the main screen) with the auto-equip switch; the Gear screen's empty-bag text follows the setting
- [x] 6.3 Check in the Android emulator: switch off, walk until a drop lands in the bag, switch back on

Notes: 4.1 checked in the web preview with 12 × 1,000 fake steps: the card listed "Found Wooden Maul, Wooden Sword, Wooden Boots +1 more", the hero card showed Armor 1, Dodge 5%, Crit 15% and "Swings every 3 steps" with the Maul, the Gear screen listed the Sword in the bag, and tapping it swapped the two. The Gear screen needed the game shared between screens, so `useGame` now reads a provider in the root layout. Sweep numbers in `sweep.md` match the proposal.

## Playtest note (2026-12-13, Android emulator Stepgeon_API36, main 8ce3647)

- Save v5 -> v6 migration: no crash, same floor/HP/gold/upgrades, no gear worn, hero card shows "Swings every step".
- Four walks written with Health Connect Toolbox (1,500 / 3,000 / 3,000 / 5,000; the last two credited 2,209 and 4,277 because older test records overlapped and Health Connect de-duplicates them, Stepgeon credited exactly what Health Connect reported).
- Drops: Wooden Helm, Sword, Boots, Mail went straight on; a Wooden Maul (same tier) went to the bag. Unread cards added up ("Found Wooden Helm, Wooden Sword, Wooden Boots +1 more"). No duplicates seen.
- Gear screen: four slots with stats, totals line, bag entry; tapping the Maul swapped it with the Sword and the hero card updated at once (Attack 17, Crit 18%, "Swings every 3 steps"); swapping back worked.
- Enemy line in a fight: "Rat · 3 / 9 HP · hits for 1 every step · dodges 10%". Goblin crit line not seen mid-fight.
- Replays played after every sync; the blackout fade only showed on real blackouts. No crashes, no JS errors.
- Feedback for later (not blocking): tier-1 Helm and Boots round to 0 armor (Helm is a crit item, Mail 0.5 rounds to 1); a same-tier Maul never auto-equips although it is stronger per step, and the empty-bag text "a better piece goes straight on" implies it would; the corridor always draws a sword (V2 shows gear on the hero); "every 3rd step" (Gear screen) vs "every 3 steps" (hero card); no tier-2 drops in a handful of floor 5-6 kills (likely luck).

## Playtest note: auto-equip (2026-12-13, emulator, main 599cd49)

- v6 save loaded as v7 with gear and bag unchanged. Settings button in the main header; "Auto-equip better gear" switch on by default, its text follows the switch.
- Switched off and walked to floor 6: "Found Copper Helm, Copper Mail, Copper Maul" (all higher tier) all went to the bag, nothing new worn, hero stats unchanged. Switched on again: still on after leaving Settings and after a force-stop restart.
- Not seen live (covered by unit tests): an empty-slot drop with the switch off, and the empty-bag text (this save always had a spare in the bag).
- Feedback for later: a save that owns all five items of a tier gets no drops on that tier's floors (no duplicates), so a full Wooden set means nothing drops on floors 1-4; Copper Mail shows 1 armor like Wooden Mail (rounding); the dev-client "Tools" bubble covers the Settings button in dev builds.

