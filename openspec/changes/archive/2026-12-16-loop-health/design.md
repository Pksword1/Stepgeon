# Design

## Context

`applySteps` resolves a walk in bulk (whole walks, fights and blackouts at once) and must match step-by-step play. The hint needs a saved count of steps since the run's deepest floor last rose, so it survives restarts and adds up over several opens like the card.

## Decisions

- **Count in steps, not days.** A step count is pure (no clock), works the same for every walker, and is what the sim can follow exactly. Days would need `now` inside game logic and would treat a 3,500-step day like a 12,000-step one. The threshold is a named balance constant (5,000), chosen from the prototype sweep (3,000 prestiges too often, 7,000 drops the second climb below target).
- **Counted inside the delve.** Wherever bulk resolution moves to a new floor that is deeper than the run's deepest, the count becomes the steps left in the walk after that point; otherwise it adds the walk's steps. A test credits the same walk in bulk and step by step.
- **"N Legacy levels" is computed, not stored.** A pure helper counts how many Legacy levels the held points plus the pending points buy from the current level. The card line is built on display from the saved count and the state, so it never goes stale after the player spends points.
- **Spend all gold reuses the sim's cheapest-first loop.** The sim's `spendGold` becomes a game function (`spendAllGold`) used by both the shop and the sim, so the button does exactly what the pacing numbers assume.
- **Max is a loop over the existing buy.** `buyPermanentMax` repeats `buyPermanent` until it returns the same state, so HP top-ups and Head Start payouts behave as with single taps.

## Risks / Trade-offs

- [Players read the hint as an order] → The text says "Good time", the button still needs the two-tap confirm, and nothing happens on its own.
- [The sim's numbers now depend on the hint threshold] → The threshold is a balance constant, and the sweep prints the prestige rule it used.
