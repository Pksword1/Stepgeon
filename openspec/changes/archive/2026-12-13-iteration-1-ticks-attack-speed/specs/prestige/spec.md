## MODIFIED Requirements

### Requirement: Points scale with depth
A prestige SHALL pay prestige points that grow with the deepest floor reached this cycle, so going deeper before prestiging pays more (currently floor(4 × 1.4^(deepest − 10)): 4 points at floor 10, 21 at floor 15).

#### Scenario: Deeper pays more
- **WHEN** comparing a prestige at deepest floor 10 with one at deepest floor 15
- **THEN** they pay 4 and 21 points
