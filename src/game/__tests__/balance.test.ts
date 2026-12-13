import {
  DEFAULT_BALANCE,
  enemyAttack,
  enemyGold,
  enemyMaxHp,
  enemyPosition,
  floorLength,
  heroAttack,
  heroMaxHp,
  heroSpeed,
  permanentCost,
  prestigePointsFor,
  upgradeCost,
} from '../balance';

const none = { attack: 0, hp: 0, speed: 0 };
const noPerm = { might: 0, vigor: 0, stride: 0, greed: 0 };

describe('balance formulas', () => {
  it('hero starts at Attack 5, HP 100, Speed 1', () => {
    expect(heroAttack(none, noPerm)).toBe(5);
    expect(heroMaxHp(none, noPerm)).toBe(100);
    expect(heroSpeed(none, noPerm)).toBe(1);
  });

  it('gold upgrades compound', () => {
    const lv2 = { attack: 2, hp: 2, speed: 2 };
    expect(heroAttack(lv2, noPerm)).toBe(Math.round(5 * 1.15 ** 2));
    expect(heroMaxHp(lv2, noPerm)).toBe(Math.round(100 * 1.15 ** 2));
    expect(heroSpeed(lv2, noPerm)).toBeCloseTo(1.21);
  });

  it('permanent upgrades add a flat percentage on top', () => {
    const perm = { might: 2, vigor: 1, stride: 2, greed: 1 };
    expect(heroAttack(none, perm)).toBe(7); // 5 × 1.4
    expect(heroMaxHp(none, perm)).toBe(120);
    expect(heroSpeed(none, perm)).toBeCloseTo(1.2);
    expect(enemyGold(1, 0, perm)).toBe(Math.round(4 * 1.2));
  });

  it('upgrade cost is 10 × 1.4^level', () => {
    expect(upgradeCost(0)).toBe(10);
    expect(upgradeCost(1)).toBe(14);
    expect(upgradeCost(2)).toBe(20);
  });

  it('floors and enemies scale per floor', () => {
    expect(floorLength(1)).toBe(600);
    expect(floorLength(2)).toBe(630);
    expect(enemyPosition(1, 0)).toBe(180);
    expect(enemyPosition(1, 2)).toBe(540);
    expect(enemyMaxHp(1, 0)).toBe(10);
    expect(enemyMaxHp(2, 0)).toBe(13);
    expect(enemyAttack(1, 0)).toBe(2);
    expect(enemyGold(1, 0, noPerm)).toBe(4);
    expect(enemyMaxHp(10, 0)).toBeGreaterThan(enemyMaxHp(9, 0));
  });

  it('prestige points scale with the deepest floor', () => {
    expect(prestigePointsFor(9)).toBe(0);
    expect(prestigePointsFor(10)).toBe(3);
    expect(prestigePointsFor(12)).toBe(5);
    expect(prestigePointsFor(15)).toBe(16);
    expect(prestigePointsFor(20)).toBe(86);
  });

  it('permanent upgrade costs scale', () => {
    expect([0, 1, 2, 3, 4, 5].map((l) => permanentCost(l))).toEqual([1, 2, 3, 5, 7, 11]);
  });

  it('unlocks prestige at floor 10', () => {
    expect(DEFAULT_BALANCE.prestigeUnlockFloor).toBe(10);
  });
});
