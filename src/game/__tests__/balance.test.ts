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
const noPerm = { might: 0, vigor: 0, stride: 0, greed: 0, legacy: 0, headStart: 0 };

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
    expect(heroSpeed(lv2, noPerm)).toBeCloseTo(1.29 ** 2);
  });

  it('permanent upgrades add a flat percentage on top', () => {
    const perm = { might: 2, vigor: 1, stride: 2, greed: 1, legacy: 0, headStart: 0 };
    expect(heroAttack(none, perm)).toBe(7); // 5 × 1.4
    expect(heroMaxHp(none, perm)).toBe(120);
    expect(heroSpeed(none, perm)).toBeCloseTo(1.2);
    // Floor 1's first enemy is a Rat (×0.6 gold): 4 × 0.6 × 1.2.
    expect(enemyGold(1, 0, perm)).toBe(Math.round(4 * 0.6 * 1.2));
  });

  it('upgrade cost is 10 × 1.4^level', () => {
    expect(upgradeCost(0)).toBe(10);
    expect(upgradeCost(1)).toBe(14);
    expect(upgradeCost(2)).toBe(20);
  });

  it('floors and enemies scale per floor', () => {
    expect(floorLength(1)).toBe(900);
    expect(floorLength(2)).toBe(1080);
    expect(floorLength(10)).toBe(4644);
    expect(enemyPosition(1, 0)).toBe(270);
    expect(enemyPosition(1, 2)).toBe(810);
    // Spot 1 is a Goblin on floors 1 and 3 (×1 HP, ×2 hit, ×1 gold).
    expect(enemyMaxHp(1, 1)).toBe(12);
    expect(enemyMaxHp(3, 1)).toBe(19); // 12 × 1.26²
    expect(enemyAttack(1, 1)).toBe(4);
    expect(enemyGold(1, 1, noPerm)).toBe(4);
    expect(enemyMaxHp(10, 1)).toBeGreaterThan(enemyMaxHp(7, 1));
  });

  it('prestige points scale with the deepest floor', () => {
    expect(prestigePointsFor(9)).toBe(0);
    expect(prestigePointsFor(10)).toBe(4);
    expect(prestigePointsFor(12)).toBe(7);
    expect(prestigePointsFor(15)).toBe(21);
    expect(prestigePointsFor(20)).toBe(115);
  });

  it('permanent upgrade costs scale', () => {
    expect([0, 1, 2, 3, 4, 5].map((l) => permanentCost("might", l))).toEqual([1, 2, 3, 5, 7, 11]);
  });

  it('unlocks prestige at floor 10', () => {
    expect(DEFAULT_BALANCE.prestigeUnlockFloor).toBe(10);
  });
});
