import { floorCost, goldForFloor } from '../balance';
import { applySteps } from '../delve';
import { initialState } from '../state';

describe('applySteps', () => {
  it('accumulates progress without clearing a floor', () => {
    const { state, report } = applySteps(initialState(), 150);
    expect(state.floor).toBe(1);
    expect(state.floorProgress).toBe(150);
    expect(state.totalSteps).toBe(150);
    expect(report.floorsCleared).toBe(0);
    expect(report.goldEarned).toBe(0);
  });

  it('clears multiple floors and carries over leftover progress', () => {
    const steps = floorCost(1) + floorCost(2) + 10;
    const { state, report } = applySteps(initialState(), steps);
    expect(state.floor).toBe(3);
    expect(state.floorProgress).toBe(10);
    expect(state.gold).toBe(goldForFloor(1) + goldForFloor(2));
    expect(report).toMatchObject({ floorsCleared: 2, fromFloor: 1, toFloor: 3 });
  });

  it('applies the boots multiplier', () => {
    const start = { ...initialState(), upgrades: { boots: 2 } };
    const { report } = applySteps(start, 100);
    expect(report.progress).toBe(150);
  });

  it.each([0, -50, NaN, Infinity])('ignores invalid step count %p', (steps) => {
    const start = initialState();
    const { state, report } = applySteps(start, steps);
    expect(state).toEqual(start);
    expect(report.steps).toBe(0);
  });

  it('does not mutate the input state', () => {
    const start = initialState();
    const copy = structuredClone(start);
    applySteps(start, 10_000);
    expect(start).toEqual(copy);
  });

  it('handles very large step counts', () => {
    const { state } = applySteps(initialState(), 1_000_000);
    expect(state.floor).toBeGreaterThan(20);
    expect(state.floorProgress).toBeLessThan(floorCost(state.floor));
  });
});
