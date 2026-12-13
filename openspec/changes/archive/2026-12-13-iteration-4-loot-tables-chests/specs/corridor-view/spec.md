## ADDED Requirements

### Requirement: Chests in the corridor
A treasure chest on the hero's floor SHALL be drawn in the corridor at its spot (placeholder art until V3), the hero stops at it, and opening it shows briefly in the live view and the replay.

#### Scenario: Walking up to a chest
- **GIVEN** a chest stands ahead on the current floor
- **WHEN** the hero walks toward it
- **THEN** the chest is drawn ahead, the hero stops at it, and the next step shows it opening
