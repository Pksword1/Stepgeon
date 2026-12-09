import { buyBoots, canBuyBoots, nextBootsCost } from '../upgrades';
import { initialState } from '../state';

describe('Boots of Striding', () => {
  it('cannot be bought without enough gold', () => {
    const s = initialState();
    expect(canBuyBoots(s)).toBe(false);
    expect(buyBoots(s)).toBe(s);
  });

  it('spends gold and levels up', () => {
    const s = { ...initialState(), gold: 30 };
    const next = buyBoots(s);
    expect(next.gold).toBe(5);
    expect(next.upgrades.boots).toBe(1);
    expect(nextBootsCost(next)).toBe(45);
  });
});
