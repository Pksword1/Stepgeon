import { bootsCost, floorCost, goldForFloor, stepMultiplier } from '../balance';

describe('balance formulas', () => {
  it('floor cost starts at 200 and grows', () => {
    expect(floorCost(1)).toBe(200);
    expect(floorCost(2)).toBe(224);
    expect(floorCost(10)).toBeGreaterThan(floorCost(9));
  });

  it('gold per floor scales linearly', () => {
    expect(goldForFloor(1)).toBe(7);
    expect(goldForFloor(5)).toBe(15);
  });

  it('boots multiply step power', () => {
    expect(stepMultiplier(0)).toBe(1);
    expect(stepMultiplier(2)).toBe(1.5);
  });

  it('boots cost grows', () => {
    expect(bootsCost(0)).toBe(25);
    expect(bootsCost(1)).toBe(45);
  });
});
