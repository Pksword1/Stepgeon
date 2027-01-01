# Spec Delta

## ADDED Requirements

### Requirement: Bosses and skills on the card
The "While you walked…" card SHALL say "Beat the Rat King" for each boss beaten and "Learned Sunder" for each skill learned, in order. If a boss was fought in those walks and still stands at the latest sync, the card SHALL name its HP left as a percentage of its full HP, rounded up. The lines add up and clear with the rest of the card.

#### Scenario: A boss falls
- **WHEN** a walk beats the Rat King for the first time
- **THEN** the card says "Beat the Rat King" and "Learned Sunder"

#### Scenario: A boss still stands
- **GIVEN** the Sporemother had 1,000 HP and the walks on the card left her at 620
- **WHEN** the card is shown
- **THEN** it says "The Sporemother is down to 62%"

#### Scenario: No boss
- **WHEN** no boss was fought and no skill learned
- **THEN** the card has none of these lines

## MODIFIED Requirements

### Requirement: Floors below 10 are tougher
From floor 11 on, enemy HP and attack SHALL grow an extra 17% per floor, compounding, on top of their normal growth. Floors 1 to 10 and enemy gold are unchanged.

#### Scenario: Floor 10 and floor 12
- **WHEN** comparing enemies with and without the extra growth
- **THEN** floor 10 is the same, and floor 12 has 1.37 times the HP and attack (1.17 twice), before rounding
