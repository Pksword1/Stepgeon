import {
  DEFAULT_BALANCE,
  enemyAttack,
  enemyCrit,
  enemyDodge,
  enemyGold,
  enemyMaxHp,
  enemySwing,
  enemyType,
  floorEnemyAttack,
  floorEnemyGold,
  floorEnemyHp,
  type Balance,
} from '../balance';

const noPerm = { might: 0, vigor: 0, stride: 0, greed: 0, legacy: 0, headStart: 0 };
const names = (floor: number) => [0, 1, 2].map((i) => enemyType(floor, i).name);

describe('enemy types', () => {
  it('cycles three line-ups, every third floor ending with an Ogre', () => {
    expect(names(1)).toEqual(['Rat', 'Goblin', 'Rat']);
    expect(names(2)).toEqual(['Goblin', 'Rat', 'Goblin']);
    expect(names(3)).toEqual(['Rat', 'Goblin', 'Ogre']);
    expect(names(4)).toEqual(names(1));
    expect(names(30)).toEqual(names(3));
    for (const line of DEFAULT_BALANCE.enemyRoster) expect(line).toHaveLength(DEFAULT_BALANCE.enemyPositions.length);
  });

  it("floor 1's first enemy is a Rat: 7 HP, hits for 1 every tick, pays 2 gold", () => {
    expect(enemyMaxHp(1, 0)).toBe(7);
    expect(enemyAttack(1, 0)).toBe(1);
    expect(enemySwing(1, 0)).toBe(1);
    expect(enemyGold(1, 0, noPerm)).toBe(2);
  });

  it('the Goblin matches the base enemy, hitting twice as hard every 2nd tick', () => {
    expect(enemyMaxHp(1, 1)).toBe(12);
    expect(enemyGold(1, 1, noPerm)).toBe(4);
    expect(enemyAttack(1, 1)).toBe(4);
    expect(enemySwing(1, 1)).toBe(2);
  });

  it('the Ogre hits for 5 times the base every 4th tick', () => {
    expect(enemySwing(3, 2)).toBe(4);
    expect(enemyAttack(3, 2)).toBe(Math.round(floorEnemyAttack(3) * 5));
    expect(enemyAttack(3, 2)).toBe(15); // 2 × 1.22² × 5 = 14.9
    expect(enemyDodge(3, 2)).toBe(0);
    expect(enemyCrit(3, 2)).toBe(0);
  });

  it('Rats dodge 10% of swings and Goblins crit 10% of theirs', () => {
    expect(enemyDodge(1, 0)).toBe(0.1);
    expect(enemyCrit(1, 0)).toBe(0);
    expect(enemyDodge(1, 1)).toBe(0);
    expect(enemyCrit(1, 1)).toBe(0.1);
  });

  it('starts the base enemy at 12 HP, growing 26% in HP and 22% in hit damage per floor', () => {
    expect(floorEnemyHp(1)).toBe(12);
    expect(floorEnemyHp(2) / floorEnemyHp(1)).toBeCloseTo(1.26);
    expect(floorEnemyAttack(2) / floorEnemyAttack(1)).toBeCloseTo(1.22);
  });

  it("keeps gold per floor about the same as today's single enemy type (within 5% over floors 1 to 30)", () => {
    let typed = 0;
    let plain = 0;
    for (let f = 1; f <= 30; f++) {
      for (let i = 0; i < 3; i++) typed += enemyGold(f, i, noPerm);
      plain += 3 * floorEnemyGold(f);
    }
    expect(Math.abs(typed / plain - 1)).toBeLessThan(0.05);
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
      enemyTypes: {
        brute: { name: 'Brute', hp: 2, attack: 0.5, gold: 3, swing: 3 },
        mite: { name: 'Mite', hp: 0.01, attack: 0.01, gold: 0.01, swing: 0 },
      },
      enemyRoster: [['brute', 'mite', 'brute']],
    };
    expect(enemyMaxHp(5, 0, b)).toBe(40);
    expect(enemyAttack(5, 0, b)).toBe(2);
    expect(enemyGold(5, 0, noPerm, b)).toBe(18);
    expect(enemySwing(5, 0, b)).toBe(3);
    expect(enemyMaxHp(5, 1, b)).toBe(1);
    expect(enemyAttack(5, 1, b)).toBe(1);
    expect(enemyGold(5, 1, noPerm, b)).toBe(1);
    expect(enemySwing(5, 1, b)).toBe(1);
  });

  it('refuses a line-up spot with no known type', () => {
    const b: Balance = { ...DEFAULT_BALANCE, enemyRoster: [['ghost']] };
    expect(() => enemyMaxHp(1, 0, b)).toThrow();
  });
});
