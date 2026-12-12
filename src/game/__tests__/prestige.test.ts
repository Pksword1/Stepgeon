import { buyPermanent, canPrestige, pendingPrestigePoints, prestige } from '../prestige';
import { initialState } from '../state';

describe('prestige', () => {
  it('is locked before floor 10', () => {
    const s = { ...initialState(), deepestFloor: 9 };
    expect(canPrestige(s)).toBe(false);
    expect(prestige(s)).toBe(s);
  });

  it('pays points for the deepest floor and resets the run', () => {
    const s = {
      ...initialState(),
      floor: 7,
      distance: 120,
      deepestFloor: 15,
      gold: 999,
      hp: 12,
      upgrades: { attack: 4, hp: 3, speed: 2 },
      totalSteps: 50_000,
    };
    expect(pendingPrestigePoints(s)).toBe(16);
    const next = prestige(s);
    expect(next).toMatchObject({
      floor: 1,
      distance: 0,
      deepestFloor: 1,
      gold: 0,
      hp: 100,
      upgrades: { attack: 0, hp: 0, speed: 0 },
      totalSteps: 50_000,
    });
    expect(next.prestige).toMatchObject({ points: 16, count: 1 });
  });

  it('keeps permanent upgrades through a prestige and applies them', () => {
    let s = { ...initialState(), deepestFloor: 10, prestige: { points: 3, count: 0, upgrades: { might: 0, vigor: 0, stride: 0, greed: 0 } } };
    s = buyPermanent(s, 'vigor'); // costs 1
    s = buyPermanent(s, 'vigor'); // costs 2
    expect(s.prestige.points).toBe(0);
    expect(s.prestige.upgrades.vigor).toBe(2);
    const after = prestige(s);
    expect(after.prestige.upgrades.vigor).toBe(2);
    expect(after.hp).toBe(140);
  });

  it('cannot buy a permanent upgrade without points', () => {
    const s = initialState();
    expect(buyPermanent(s, 'might')).toBe(s);
  });
});
