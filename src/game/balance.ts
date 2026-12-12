/**
 * All tuning numbers live here. Keep every formula pure and cheap.
 *
 * Numbers are grouped in a `Balance` object so the simulator can compare
 * alternatives. The game itself always uses DEFAULT_BALANCE.
 */

export type StatKey = 'attack' | 'hp' | 'speed';
export type PermanentKey = 'might' | 'vigor' | 'stride' | 'greed';

export interface Balance {
  /** Hero stats before any upgrade. */
  heroAttack: number;
  heroHp: number;
  heroSpeed: number;
  /** Compounding growth per gold upgrade level, e.g. 1.15 = +15% per level. */
  attackGrowth: number;
  hpGrowth: number;
  speedGrowth: number;
  /** Gold upgrade cost: upgradeBaseCost × upgradeCostGrowth^level. Same curve for every stat. */
  upgradeBaseCost: number;
  upgradeCostGrowth: number;

  /** Floor length in distance units: floorBaseLength × floorLengthGrowth^(floor-1). */
  floorBaseLength: number;
  floorLengthGrowth: number;
  /** Where the enemies stand on every floor, as fractions of its length (ascending). */
  enemyPositions: readonly number[];
  /** Enemy stats on floor 1 and their compounding growth per floor. */
  enemyBaseHp: number;
  enemyHpGrowth: number;
  enemyBaseAttack: number;
  enemyAttackGrowth: number;
  enemyBaseGold: number;
  enemyGoldGrowth: number;

  /** Deepest floor needed to unlock prestige. */
  prestigeUnlockFloor: number;
  /** Prestige points: floor(prestigeBasePoints × prestigePointGrowth^(deepest - unlock floor)). */
  prestigeBasePoints: number;
  prestigePointGrowth: number;
  /** Permanent upgrade cost: ceil(permanentCostGrowth^level) points. */
  permanentCostGrowth: number;
  /** Additive bonus per permanent upgrade level, e.g. 0.1 = +10% per level. */
  permanentBonus: Record<PermanentKey, number>;
}

export const DEFAULT_BALANCE: Balance = {
  heroAttack: 5,
  heroHp: 100,
  heroSpeed: 1,
  attackGrowth: 1.15,
  hpGrowth: 1.15,
  speedGrowth: 1.1,
  upgradeBaseCost: 10,
  upgradeCostGrowth: 1.4,

  floorBaseLength: 600,
  floorLengthGrowth: 1.05,
  enemyPositions: [0.3, 0.6, 0.9],
  enemyBaseHp: 10,
  enemyHpGrowth: 1.2,
  enemyBaseAttack: 2,
  enemyAttackGrowth: 1.15,
  enemyBaseGold: 4,
  enemyGoldGrowth: 1.2,

  prestigeUnlockFloor: 10,
  prestigeBasePoints: 2,
  prestigePointGrowth: 1.3,
  permanentCostGrowth: 1.6,
  permanentBonus: { might: 0.1, vigor: 0.1, stride: 0.05, greed: 0.1 },
};

export interface StatLevels {
  attack: number;
  hp: number;
  speed: number;
}

export interface PermanentLevels {
  might: number;
  vigor: number;
  stride: number;
  greed: number;
}

const grow = (base: number, growth: number, n: number) => base * growth ** n;

// ---- Hero ----

export function heroAttack(levels: StatLevels, perm: PermanentLevels, b: Balance = DEFAULT_BALANCE): number {
  const raw = grow(b.heroAttack, b.attackGrowth, levels.attack) * (1 + b.permanentBonus.might * perm.might);
  return Math.max(1, Math.round(raw));
}

export function heroMaxHp(levels: StatLevels, perm: PermanentLevels, b: Balance = DEFAULT_BALANCE): number {
  const raw = grow(b.heroHp, b.hpGrowth, levels.hp) * (1 + b.permanentBonus.vigor * perm.vigor);
  return Math.max(1, Math.round(raw));
}

/** Distance moved per walking step. Not rounded: fractional speed is fine. */
export function heroSpeed(levels: StatLevels, perm: PermanentLevels, b: Balance = DEFAULT_BALANCE): number {
  return grow(b.heroSpeed, b.speedGrowth, levels.speed) * (1 + b.permanentBonus.stride * perm.stride);
}

export function upgradeCost(level: number, b: Balance = DEFAULT_BALANCE): number {
  return Math.round(grow(b.upgradeBaseCost, b.upgradeCostGrowth, level));
}

// ---- Floors and enemies ----

export function floorLength(floor: number, b: Balance = DEFAULT_BALANCE): number {
  return Math.round(grow(b.floorBaseLength, b.floorLengthGrowth, floor - 1));
}

/** Distance from the floor's start to enemy `index` (0-based). */
export function enemyPosition(floor: number, index: number, b: Balance = DEFAULT_BALANCE): number {
  return Math.round(floorLength(floor, b) * b.enemyPositions[index]);
}

export function enemyMaxHp(floor: number, b: Balance = DEFAULT_BALANCE): number {
  return Math.max(1, Math.round(grow(b.enemyBaseHp, b.enemyHpGrowth, floor - 1)));
}

export function enemyAttack(floor: number, b: Balance = DEFAULT_BALANCE): number {
  return Math.max(1, Math.round(grow(b.enemyBaseAttack, b.enemyAttackGrowth, floor - 1)));
}

export function enemyGold(floor: number, perm: PermanentLevels, b: Balance = DEFAULT_BALANCE): number {
  const raw = grow(b.enemyBaseGold, b.enemyGoldGrowth, floor - 1) * (1 + b.permanentBonus.greed * perm.greed);
  return Math.max(1, Math.round(raw));
}

// ---- Prestige ----

export function prestigePointsFor(deepestFloor: number, b: Balance = DEFAULT_BALANCE): number {
  if (deepestFloor < b.prestigeUnlockFloor) return 0;
  return Math.floor(grow(b.prestigeBasePoints, b.prestigePointGrowth, deepestFloor - b.prestigeUnlockFloor));
}

export function permanentCost(level: number, b: Balance = DEFAULT_BALANCE): number {
  return Math.ceil(b.permanentCostGrowth ** level - 1e-9);
}
