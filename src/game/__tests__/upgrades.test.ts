import { buyUpgrade, canBuyUpgrade, nextUpgradeCost } from '../upgrades';
import { initialState } from '../state';

describe('gold upgrades', () => {
  it('cannot buy without gold', () => {
    const s = initialState();
    expect(canBuyUpgrade(s, 'attack')).toBe(false);
    expect(buyUpgrade(s, 'attack')).toBe(s);
  });

  it('buys a level and charges the cost', () => {
    const s = { ...initialState(), gold: 30 };
    const next = buyUpgrade(s, 'attack');
    expect(next.upgrades.attack).toBe(1);
    expect(next.gold).toBe(20);
    expect(nextUpgradeCost(next, 'attack')).toBe(14);
    expect(nextUpgradeCost(next, 'hp')).toBe(10);
  });

  it('an HP upgrade raises current HP by the max HP gained', () => {
    const s = { ...initialState(), gold: 10, hp: 40 };
    const next = buyUpgrade(s, 'hp');
    expect(next.hp).toBe(55);
  });

  it('does not mutate the input state', () => {
    const s = { ...initialState(), gold: 100 };
    const copy = structuredClone(s);
    buyUpgrade(s, 'speed');
    expect(s).toEqual(copy);
  });
});
