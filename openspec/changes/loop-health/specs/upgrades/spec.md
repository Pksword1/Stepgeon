## ADDED Requirements

### Requirement: Spend all gold
The gold shop SHALL offer a "Spend all gold" action that buys the cheapest affordable stat level again and again (ties go Attack, then HP, then Speed) until no level is affordable, with the same effects as buying each level by hand (an HP level raises current HP too). It is enabled only while at least one level is affordable.

#### Scenario: After a prestige
- **GIVEN** 500 gold and every stat at level 0
- **WHEN** the player taps "Spend all gold"
- **THEN** levels are bought cheapest first until the gold left is below every next cost

#### Scenario: Nothing affordable
- **GIVEN** less gold than every next cost
- **THEN** "Spend all gold" is disabled
