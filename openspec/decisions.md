# Decision log

Short record of what was chosen and what was rejected, so settled questions stay settled. Newest first. Add a line when a change is archived or when Sam makes a call outside a change.

## Decided

- 2026-12-14 (iteration 6, Sam): Armor sets are the Helm, Mail and Boots of one material, any rarity; weapons are in no set. 2 pieces give the set's 2-piece bonus and 3 its 3-piece bonus instead; only the set with the most pieces counts. Themes cycle down the tiers: Keen (+3 / +8 points of dodge and crit), Guard (+25% / +50% of the armor from gear, rounded up), Swift (+10% / +25% Speed). No HP theme, so swapping gear never heals. Auto-equip still judges pieces on their own, so a better drop can break a set. Save v11 (sets completed on the card). Chosen over one bonus for every set and over named set families across materials.
- 2026-12-14 (iteration 6): The theme cycle starts at Keen, not Guard as proposed: Wooden Guard turned the Wooden set's 1 armor into 2 and fully blocked enemies four floors deeper (armor reach target ≤ +2). Guard's proposed "at least +1 armor" was dropped for the same reason.
- 2026-12-13 (iteration 5, Sam): Components are enemy parts: Rats drop Hide, Goblins Scrap, Ogres Tusk, as untiered counts (the floor's tier per drop, Ogres twice), on their own roll beside the item roll; chests hold the floor's tier of each. Chosen over one material per tier and tiered parts. Recipes cost components only (Sword 6 Scrap, Maul 8 Scrap + 4 Tusk, Helm 4 + 4 Hide, Mail 10 Scrap, Boots 8 Hide; ×1.7 a tier; Rare ×3, Epic ×8); only the run's deepest tier, not an owned item; the crafted item goes straight on. Components reset on prestige. Save v10.
- 2026-12-13 (iteration 5): Auto-equip compares armor by stats (armor, then dodge + crit), weapons still by tier then rarity: comparing weapons by damage per step put same-tier Mauls on by themselves and pushed dead steps to 40% and the cost of skipping Attack below 1.2×. Rarity shows on Mail as dodge (+2% / +4%); +1 / +2 armor was rejected because it let a floor-1 Epic set block enemies 10 floors deeper.
- 2026-12-13 (iteration 5, Sam): First floor 10 targets move to day 3.5-7 (7,000 steps) and 6-14 (3,500). Crafting brings them to 3.8 and 6.6 on the sweep's seeds (4.3 and 8.0 over 20). Enemies hitting 10% harder and tripled recipe costs were rejected.
- 2026-12-13 (iteration 5 playtest, archived): Passed; Sam signed it off. A recipe that wouldn't beat the worn item now warns. Left for later: Scrap is the crafting bottleneck while Hide and Tusk pile up, and Rare/Epic Boots (Hide only) come far sooner than other pieces; "Need more" doesn't say which component; weapons still auto-equip by tier, so a same-tier Maul stays in the bag.
- 2026-12-13 (iteration 4, archived): Emulator playtest passed (v8 save loads, chests live and in replays, card chest and sale lines, rarity colours, Settings on the left). Sam signed it off as is. Left for later: sale gold is too small to notice (1-2 gold an item); rarity can't be seen on low-tier armor (Wooden Mail is 1 armor at every rarity); auto-equip compares tier, then rarity, so a lower-tier Epic with better stats stays in the bag.
- 2026-12-13 (iteration 4, Sam): Rarity is a grade of the item (Common / Rare / Epic), with fixed stats: Rare ×1.25 attack and armor and +2 points on the dodge or crit the kind already has, Epic ×1.5 and +4. Chosen over "rare = a deeper tier" and named unique items. Each enemy type has its own loot table (drop chance, kind weights, rarity odds): Rats 20% (never a Maul), Goblins 30%, Ogres 75% and rarer (never a Sword). Auto-equip compares tier, then rarity. Save v9.
- 2026-12-13 (iteration 4): Duplicates are sold on the spot (this replaces iteration 2's "never drop what you own", so a whole owned tier still pays). The bag holds 30; past that the weakest item (tier, rarity, oldest) is sold. No manual sell button yet. Sale value 0.25 × the tier's base enemy gold: the proposed ×2 flooded the first week with gold.
- 2026-12-13 (iteration 4): Treasure chests: a 25% chance each time the hero starts a floor (stairs, blackout, prestige), at 45% of its length; the hero stops and spends 1 step opening it for 2× the floor's base enemy gold and one item (30% Rare, 8% Epic). Re-walked floors re-roll, so blackouts can find new chests. Placeholder art until V3.
- 2026-12-13 (iteration 4, Sam): The 3,500-step first floor 10 target moves from day 10-14 to day 8-14. Chests and rarer loot bring it to day 8.2; making enemies hit 20% harder (back to day 10.0) or toning down loot was rejected.
- 2026-12-13 (iteration 3, archived): Emulator playtest passed (Legacy row at 5 points, ×1.15 / ×1.03 applied with the HP top-up, kept after a restart). Sam signed it off. Left for later: Legacy's ×1.15 can't be seen at 5 Attack (rounding), and its shop row wraps on a phone-width screen.
- 2026-12-13 (iteration 3, Sam): A fifth permanent upgrade, Legacy, compounds: each level multiplies Attack and max HP by ×1.15 and Speed by ×1.03, cost 5 × 1.6^level. Might, Vigor, Stride and Greed stay additive. Making those four compound instead was rejected because it runs away (floor 114 to 477 by day 90). Speed was proposed at ×1.05 and set to ×1.03 in the build: more Speed per level raised dead steps above 40% (see the change's `sweep.md`). The climb-back target now measures the climb to the previous run's deepest floor, since every lasting bonus makes floor 10 easier by design. Save v8.
- 2026-12-13 (iteration 2, Sam): Gear comes from chance drops, not fixed chests: every beaten enemy has a 30% chance to drop an item from its floor's tier pool (Sword, Maul, Helm, Mail, Boots; 4 floors per tier), never one the hero already owns. Item stats stay fixed; only whether and which item drops is luck, for surprise and collection appeal. A higher tier goes on by itself, the rest goes to the bag; the Gear screen swaps. Per-enemy drop tables, rarities, treasure chests and selling duplicates stay in iteration 4.
- 2026-12-13 (iteration 2, Sam at playtest sign-off): Auto-equip of higher-tier drops is a player setting (Settings screen, on by default, kept through prestige; save v7). Off sends every drop to the bag.
- 2026-12-13 (iteration 2 playtest, open): Auto-equip judges by tier only, so a same-tier Maul (stronger per step than the Sword) never goes on by itself. Tier-1 Helm and Boots round to 0 armor and Copper Mail to the same 1 armor as Wooden Mail. Owning a whole tier means no drops on its floors (no duplicates; fixed in iteration 4 by selling duplicates). Auto-equip now also compares rarity, but still not stats.
- 2026-12-13 (iteration 2): Rats dodge 10%, Goblins crit 10%; dodge caps at 40%, crit (×2, before armor) at 50%. Retune so gear doesn't halve the first week: base enemy HP 12 (was 10), growth HP 26% and hits 22% per floor (were 25% and 20%).
- 2026-12-13 (iteration 2): Walk-back is measured to the run's frontier (its deepest floor, or where a full-HP hero blacks out first), because buying HP between opens lets a run end deeper than a fresh hero reaches. New pacing target: the best armor that drops on floor F fully blocks no enemy deeper than F + 2.
- 2026-12-13 (V1, archived): The corridor view is drawn with Skia (`@shopify/react-native-skia`, a native package) in placeholder vector art: square stone corridor, hero over the shoulder, Rat / Goblin / Ogre in the way. Rejected plain Views (no slanted quads, rework for V2/V3) and SVG. Steps synced on open replay in at most 6 s (oldest part skipped with one fade, tap to skip); while the app is in the foreground it syncs every 15 s and plays new steps at about two a second. The view only draws: the timeline of what happened is never saved and never changes the game.
- 2026-12-13 (V1 playtest): A blackout in a replay's skipped start is named ("Blacked out on floor 4"), the enemy's line shows once it is within 4 blocks, and the canvas draws nothing at rest (one still frame; torches flicker only while something plays).
- 2026-12-13 (Sam): EAS free-tier builds are limited. Build dev clients and APKs locally on Sam's PC whenever possible; use EAS only when a local build is not possible, and ask first.
- 2026-12-13 (iteration 1, archived): Each step is a tick. The hero swings every tick (bare hands); enemy types swing on their own interval counted from the fight's first tick: Rat every tick, Goblin every 2nd, Ogre every 4th. Same-tick swings land together, so the mutual knockout rule is unchanged. Floors cycle three line-ups (Rat-Goblin-Rat, Goblin-Rat-Goblin, Rat-Goblin-Ogre). The fight's tick count is saved (save v5).
- 2026-12-13 (iteration 1): Sam approved the retune with Speed +29% per level instead of the research's +20%, which left the day-60 walk back near 3,000 steps. Floors grow 20% each and start at 900 units (850 in the proposal; 900 keeps the 3,500-step first floor 10 on day 10.2). Prestige pays 4 × 1.4^(deepest − 10). Dead steps fell from 51% to 34% and the walk back from 1,888 to 974 steps.
- 2026-12-13 (iteration 1): Emulator playtest passed (swing timing on screen matched by hand, Speed +29% in the shop, no crash after a floor's last enemy). Sam signed it off.
- 2026-12-13 (iteration 0, archived): The "While you walked" card is saved and adds up every sync with steps until the player taps Got it (Sam chose this over a daily reset). Prestige also clears it.
- 2026-12-13 (iteration 0): Random numbers are one Mulberry32 state saved in the game; seeds come from outside the game logic (a random seed per new game or migrated save). Enemies come from enemy types in balance data; the only type so far is the Goblin at ×1.
- 2026-12-13 (iteration 0): Emulator playtest passed (card adds up, survives a restart, Got it clears it). Sam signed it off.
- 2026-12-13: MVP scope and order are in `roadmap.md` (iterations 0 to 9 plus visual steps V1 to V3). Run-wide prestige multipliers come right after gear (iteration 3); head starts stay after crafting.
- 2026-12-13: No auto-walk or skip through floors that armor makes harmless. Speed scaling (gold upgrades and Stride-style prestige upgrades) is the intended answer to re-walking: blackouts are normal, and a strong hero crosses early floors in very few steps.
- 2026-12-13: The seven pacing targets from the incremental-game design research (listed in `roadmap.md`) go into the pacing spec in iteration 0 and are measured by the sim from then on.
- 2026-12-13: Randomness is allowed (crit, dodge, drops), using a seeded generator saved in the game state so the sim reproduces each run. This replaces the fixed-only rule of 2026-12-12 for those systems.
- 2026-12-13: Armor, dodge and crit come only from gear. Attack, HP and Speed stay on the gold upgrade bar.
- 2026-12-13: Armor is a flat reduction per hit, with no minimum: enough armor fully blocks weak enemies, which guarantees progress through low floors.
- 2026-12-13: Gear slots for the MVP: one weapon, plus head, body and feet armor.
- 2026-12-13: Items have fixed stats, never randomly rolled, now or later, so progress down the floors is planned.
- 2026-12-13: Gear and crafting components reset on prestige. The logbook survives prestige.
- 2026-12-13: Crafting costs components only in the MVP. A gold cost may come later.
- 2026-12-13: Duplicate items sell for gold. A later inventory may let players sell or break items into components.
- 2026-12-13: Still no healing in the MVP. Regeneration, healing armor or lifesteal procs may come after it.
- 2026-12-13: The corridor view animates live while the app is open and plays a sped-up replay of synced steps on a later open.
- 2026-12-13: Buying an HP or Vigor level mid-run also raises current HP by the same amount. Sam accepted this for now, even though repeated buys act like healing.
- 2026-12-13: Until the MVP timeline (iterations 0 to 9 and V1 to V3) is finished, playtests happen in the Android emulator instead of on the phone. Phone playtests come back after the MVP.
- 2026-12-13: Adopt OpenSpec for game changes. Every gameplay change includes pacing sim numbers and a phone playtest before it is archived.
- 2026-12-12: Tuned numbers (PR 2): hero ATK 5 / HP 100 / SPD 1; upgrades +15% / +15% / +10% compounding, cost 10 × 1.4^level; enemy HP 10 (+25%/floor), ATK 2 (+20%), gold 4 (+20%); floor 600 (+5%); 3 enemies at 30/60/90%. Prestige points floor(3 × 1.4^(deepest − 10)); permanent upgrades +20% (Stride +10%), cost ceil(1.6^level).
- 2026-12-12: No healing (per step or between floors) for now. It may come later as an upgrade or prestige upgrade.
- 2026-12-12: Mutual knockout: the hero gets the enemy's gold, then blacks out.
- 2026-12-12: Blackout always returns to floor 1, with no softening. Gold and upgrades are kept.
- 2026-12-12: Prestige unlocks at floor 10 (fixed). Gold resets on prestige. Points scale with the deepest floor; permanent upgrade costs scale too.
- 2026-12-12: Enemies and floors are fixed, not random, so the sim is exact. Random floors are a later loop.
- 2026-12-12: Build this one core loop and play it for a week before stacking more loops. Art comes later.
- 2026-12-11: Steps come from the Health Connect aggregate on app open. No background service.

## Rejected

- 2026-12-13 (Sam): Fixed end-of-floor chests with a set item per floor (the first iteration 2 proposal). Drops by chance are more exciting to come back to.
- 2026-12-13 (Sam): The walker-spread pacing target (3,500 vs 12,000 steps within 3×). Stepgeon is single-player and about getting people walking, not keeping walkers level.
- 2026-12-12: A "pace" choice before each walk (Push / Plunder / Scout).
- 2026-12-12: Biome, boss and daily-goal layers in the first plan (parked, not rejected forever: bosses and varied floors are on the later-loops list).

## Parked (from the design plan, not built)

- Items, loot, more stats, biomes and the corridor view are now planned in `roadmap.md`. Still parked: bosses every 10 floors, gold find, healing, random events (banes and boons).
- Lantern of Plunder gold upgrade (patch in project files, from before the core loop was rebuilt).

## Where the code and the design plan differ (as of 2026-12-13)

These are open, not decided. The specs describe what the code does today.

- **Daily soft cap not built.** The plan says steps above ~30,000 a day count at half value. The code credits every step.
- **Clock running backwards.** The plan says the last sync time never moves back. The code ignores a last sync time in the future, but saves `now` as the new last sync time even if it is earlier than the old one.
- **30-day limit vs "steps are never lost".** Steps older than 30 days before a sync are not credited (Health Connect's default history limit).
- **"First open after a walk: 2+ floors and first upgrades bought"** is a plan target that the sweep does not measure yet.
- **Pacing targets main misses (as of iteration 5):** walk-back (about 1,960 steps on day 60, and day 90 above day 30) and second climb / first (0.74 on the sweep's seeds, 0.70 over 20). Numbers in the iteration 5 change's `sweep.md`. Walk-back has a floor of about 7 steps a floor (each enemy takes at least one tick, each walk to the next enemy or the stairs rounds up to a whole step), so Speed alone can't make deep re-walks cheap; it needs a rule change in a later iteration. Second climb: iteration 7 (head starts).
- **Open question (Sam, 2026-12-13): what goal to set for blacking out and re-walking.** Blackouts and re-walks are normal in an incremental prestige game with both in-run and permanent upgrades, so the walk-back and dead-step targets may need rethinking rather than a rule change. Discuss before acting on the walk-back miss.
- **Card wording after a blackout (from the iteration 0 playtest).** A walk that blacks out without clearing a floor says "Pressed on along the corridor"; something like "Blacked out on floor 4, back to floor 1" would be clearer. Fix in a later iteration.
- **Card after a walk that ends mid-fight (from the iteration 1 playtest).** The card says only "Pressed on along the corridor"; something like "Fighting a Goblin on floor 3" would be clearer. Fix with the blackout wording.
- **Card "since" time (from the iteration 0 playtest).** It shows the first app open that found new steps, not when the walk started, which reads oddly for a morning walk opened at noon. Revisit in a later iteration.
- **Corridor smoothness on a phone (from the V1 playtest).** Frames are drawn on the JS thread; the emulator's software GPU could not judge smoothness, and stills did not catch the hero's lunge or red tint. Check on the phone after the MVP; move drawing to worklets if it stutters.
