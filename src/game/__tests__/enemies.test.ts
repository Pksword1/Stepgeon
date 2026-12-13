import { DEFAULT_BALANCE, enemyAttack, enemyGold, enemyMaxHp, enemyType, type Balance } from '../balance';

const noPerm = { might: 0, vigor: 0, stride: 0, greed: 0 };

// The formulas from before enemy types existed: every enemy was the floor's base enemy.
const oldHp = (f: number) => Math.max(1, Math.round(10 * 1.25 ** (f - 1)));
const oldAttack = (f: number) => Math.max(1, Math.round(2 * 1.2 ** (f - 1)));
const oldGold = (f: number, greed: number) => Math.max(1, Math.round(4 * 1.2 ** (f - 1) * (1 + 0.2 * greed)));

describe('enemy types', () => {
  it('has one Goblin at every spot', () => {
    expect(DEFAULT_BALANCE.enemyRoster).toHaveLength(DEFAULT_BALANCE.enemyPositions.length);
    for (let i = 0; i < DEFAULT_BALANCE.enemyPositions.length; i++) {
      expect(enemyType(1, i).name).toBe('Goblin');
    }
  });

  it('gives exactly the same enemy numbers as before enemy types (floors 1 to 60)', () => {
    for (let floor = 1; floor <= 60; floor++) {
      for (let spot = 0; spot < 3; spot++) {
        expect(enemyMaxHp(floor, spot)).toBe(oldHp(floor));
        expect(enemyAttack(floor, spot)).toBe(oldAttack(floor));
        expect(enemyGold(floor, spot, noPerm)).toBe(oldGold(floor, 0));
        expect(enemyGold(floor, spot, { ...noPerm, greed: 3 })).toBe(oldGold(floor, 3));
      }
    }
  });

  it('scales the floor numbers by the type multipliers, rounded, never below 1', () => {
    const b: Balance = {
      ...DEFAULT_BALANCE,
      enemyBaseHp: 20,
      enemyHpGrowth: 1,
      enemyBaseAttack: 4,
      enemyAttackGrowth: 1,
      enemyBaseGold: 6,
      enemyGoldGrowth: 1,
      enemyTypes: { brute: { name: 'Brute', hp: 2, attack: 0.5, gold: 3 }, mite: { name: 'Mite', hp: 0.01, attack: 0.01, gold: 0.01 } },
      enemyRoster: ['brute', 'mite', 'brute'],
    };
    expect(enemyMaxHp(5, 0, b)).toBe(40);
    expect(enemyAttack(5, 0, b)).toBe(2);
    expect(enemyGold(5, 0, noPerm, b)).toBe(18);
    expect(enemyMaxHp(5, 1, b)).toBe(1);
    expect(enemyAttack(5, 1, b)).toBe(1);
    expect(enemyGold(5, 1, noPerm, b)).toBe(1);
  });

  it('refuses a roster spot with no known type', () => {
    const b: Balance = { ...DEFAULT_BALANCE, enemyRoster: ['ghost'] };
    expect(() => enemyMaxHp(1, 0, b)).toThrow();
  });
});
