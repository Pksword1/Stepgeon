/**
 * All tuning numbers live here. Keep every formula pure and cheap.
 *
 * Numbers are grouped in a `Balance` object so the simulator can compare
 * alternatives. The game itself always uses DEFAULT_BALANCE.
 */

import type { GearBalance } from './gear';
import type { HometownBalance } from './hometown';
import type { LogbookBalance } from './logbook';

export type StatKey = 'attack' | 'hp' | 'speed';
/** Permanent upgrades whose bonus adds up per level. */
export type AdditiveKey = 'might' | 'vigor' | 'stride' | 'greed';
/** Every permanent upgrade: the additive four plus Legacy, which compounds. */
export type PermanentKey = AdditiveKey | 'legacy' | 'headStart';

/** A kind of enemy: multipliers on the floor's base enemy HP, attack and gold, and how often it swings. */
export interface EnemyType {
  /** One line for the logbook. */
  note?: string;
  name: string;
  hp: number;
  attack: number;
  gold: number;
  /** Ticks (steps) between its swings: 1 = every step, 3 = on the 3rd, 6th, 9th step of the fight. */
  swing: number;
  /** Chance (0..1) to dodge each of the hero's swings. */
  dodge?: number;
  /** Chance (0..1) that each of its swings is a crit. */
  crit?: number;
}

export interface Balance {
  /** Hero stats before any upgrade. */
  heroAttack: number;
  heroHp: number;
  heroSpeed: number;
  /** Ticks (steps) between the hero's swings. 1 = every step (bare hands; weapons may change it later). */
  heroSwing: number;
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
  /** Past floor deepFrom, enemy HP and attack also grow by deepGrowth per floor. */
  deepFrom: number;
  deepGrowth: number;
  enemyBaseGold: number;
  enemyGoldGrowth: number;
  /** Every enemy type, by id. */
  enemyTypes: Readonly<Record<string, EnemyType>>;
  /**
   * Biomes: floors come in runs of floorsPerBiome, each run a biome with its own
   * line-ups. Past the last biome they start again from the first.
   */
  floorsPerBiome: number;
  biomes: readonly Biome[];

  /** Gear: items, loot tables, rarities, chests, the bag, chance caps and the crit multiplier (see gear.ts). */
  gear: GearBalance;

  /** Logbook: entry chances and the bonus per entry (see logbook.ts). */
  logbook: LogbookBalance;

  /** Hometown: Homestones, buildings, crops and potions (see hometown.ts). */
  hometown: HometownBalance;

  /** Deepest floor needed to unlock prestige. */
  prestigeUnlockFloor: number;
  /** Steps with no new deepest floor in the run before the game suggests a prestige (once unlocked). */
  prestigeHintSteps: number;
  /** Prestige points: floor(prestigeBasePoints × prestigePointGrowth^(deepest - unlock floor)). */
  prestigeBasePoints: number;
  prestigePointGrowth: number;
  /** Permanent upgrade cost: ceil(permanentCostGrowth^level) points. */
  permanentCostGrowth: number;
  /** Additive bonus per permanent upgrade level, e.g. 0.1 = +10% per level. */
  permanentBonus: Record<AdditiveKey, number>;
  /**
   * Legacy, the compounding permanent upgrade: each level multiplies Attack and
   * max HP by attackHpFactor and Speed by speedFactor. Cost ceil(costBase × permanentCostGrowth^level).
   */
  legacy: { attackHpFactor: number; speedFactor: number; costBase: number };
  /**
   * Head Start: what a fresh run starts with, level by level (each level adds to
   * the ones before it). costs[i] buys level i + 1; costs and levels have the same length,
   * and past the last level it is maxed.
   */
  headStart: { costs: readonly number[]; levels: readonly HeadStartLevel[] };
}

export interface Biome {
  id: string;
  name: string;
  /**
   * Line-ups: which enemy type stands at each spot (same order as enemyPositions).
   * The biome's n-th floor (from 1) uses line (n - 1) mod the number of lines.
   */
  roster: readonly (readonly string[])[];
  /** Places in the biome for the logbook, found in this order. */
  places?: readonly { id: string; name: string; note?: string }[];
}

/** One Head Start level: items worn at the start of each run and components carried. */
export interface HeadStartLevel {
  /** What the level adds, as the shop names it ("Wooden Sword"). */
  name: string;
  items?: readonly string[];
  components?: Readonly<Record<string, number>>;
}

export const DEFAULT_BALANCE: Balance = {
  heroAttack: 5,
  heroHp: 100,
  heroSpeed: 1,
  heroSwing: 1,
  attackGrowth: 1.15,
  hpGrowth: 1.15,
  speedGrowth: 1.29,
  upgradeBaseCost: 10,
  upgradeCostGrowth: 1.4,

  floorBaseLength: 900,
  floorLengthGrowth: 1.2,
  enemyPositions: [0.3, 0.6, 0.9],
  enemyBaseHp: 12,
  enemyHpGrowth: 1.26,
  enemyBaseAttack: 2,
  enemyAttackGrowth: 1.22,
  deepFrom: 10,
  deepGrowth: 1.15,
  enemyBaseGold: 4,
  enemyGoldGrowth: 1.2,
  enemyTypes: {
    rat: { name: 'Rat', hp: 0.6, attack: 0.5, gold: 0.6, swing: 1, dodge: 0.1, note: 'Fat on spilt grain. Quick, and hard to hit.' },
    goblin: { name: 'Goblin', hp: 1, attack: 2, gold: 1, swing: 2, crit: 0.1, note: 'Hits hard every other swing, and sometimes very hard.' },
    ogre: { name: 'Ogre', hp: 2.2, attack: 5, gold: 2.5, swing: 4, note: 'Slow to swing. You will feel it when it does.' },
    bat: { name: 'Spore Bat', hp: 0.45, attack: 0.6, gold: 0.6, swing: 1, dodge: 0.2, note: 'Rides the spore clouds. Strike when it lands.' },
    myconid: { name: 'Myconid', hp: 1.4, attack: 1.4, gold: 1, swing: 2, note: 'Soft as a mushroom, tough as an old root.' },
    troll: { name: 'Cave Troll', hp: 2.4, attack: 5.5, gold: 2.5, swing: 5, note: 'Waits five breaths between blows. Use them.' },
    skeleton: { name: 'Skeleton', hp: 0.6, attack: 0.5, gold: 0.6, swing: 1, crit: 0.1, note: 'Its sword still finds the gaps in armor.' },
    ghoul: { name: 'Ghoul', hp: 0.9, attack: 2, gold: 1, swing: 2, dodge: 0.1, note: 'Slips aside from careless swings.' },
    wraith: { name: 'Wraith', hp: 1.7, attack: 4, gold: 2.5, swing: 3, dodge: 0.2, note: 'More mist than body. Many blows pass straight through.' },
    imp: { name: 'Fire Imp', hp: 0.5, attack: 0.6, gold: 0.6, swing: 1, dodge: 0.1, crit: 0.1, note: 'Darts and bites. Never where you aimed.' },
    salamander: { name: 'Salamander', hp: 1, attack: 2.2, gold: 1, swing: 2, crit: 0.15, note: 'Its tail lashes for burning crits.' },
    golem: { name: 'Magma Golem', hp: 3, attack: 7.5, gold: 2.5, swing: 6, note: 'Six steps to wind up, one to flatten you.' },
    shade: { name: 'Shade', hp: 0.5, attack: 0.5, gold: 0.6, swing: 1, dodge: 0.25, note: 'A shadow that steps away from your blade.' },
    horror: { name: 'Horror', hp: 1.2, attack: 3, gold: 1, swing: 3, crit: 0.1, note: 'Every third breath, something terrible.' },
    devourer: { name: 'Devourer', hp: 2.4, attack: 5, gold: 2.5, swing: 4, crit: 0.1, note: 'The Abyss given teeth.' },
  },
  floorsPerBiome: 10,
  biomes: [
    {
      id: 'cellar',
      name: 'Cellar',
      roster: [['rat', 'goblin', 'rat'], ['goblin', 'rat', 'goblin'], ['rat', 'goblin', 'ogre']],
      places: [
        { id: 'old-well', name: 'Old Well', note: 'A dry well full of lost coins and older bones.' },
        { id: 'wine-racks', name: 'Wine Racks', note: 'Smashed bottles. The rats got here first.' },
        { id: 'collapsed-stair', name: 'Collapsed Stair', note: 'The old way down, buried. Someone dug around it.' },
      ],
    },
    {
      id: 'caves',
      name: 'Fungal Caves',
      roster: [['bat', 'myconid', 'bat'], ['myconid', 'bat', 'myconid'], ['bat', 'myconid', 'troll']],
      places: [
        { id: 'glowcap-grove', name: 'Glowcap Grove', note: 'Mushrooms as tall as doors, glowing softly.' },
        { id: 'dripping-grotto', name: 'Dripping Grotto', note: 'Water drips in a rhythm, like footsteps.' },
        { id: 'spore-chimney', name: 'Spore Chimney', note: 'A shaft of drifting spores rising out of sight.' },
      ],
    },
    {
      id: 'crypt',
      name: 'Sunken Crypt',
      roster: [['skeleton', 'ghoul', 'skeleton'], ['ghoul', 'skeleton', 'ghoul'], ['skeleton', 'ghoul', 'wraith']],
      places: [
        { id: 'drowned-chapel', name: 'Drowned Chapel', note: 'Pews under black water. A bell rings below.' },
        { id: 'bone-gallery', name: 'Bone Gallery', note: 'Skulls stacked to the ceiling, all facing you.' },
        { id: 'flooded-ossuary', name: 'Flooded Ossuary', note: 'The water here is warm. Don\'t ask why.' },
      ],
    },
    {
      id: 'magma',
      name: 'Magma Deep',
      roster: [['imp', 'salamander', 'imp'], ['salamander', 'imp', 'salamander'], ['imp', 'salamander', 'golem']],
      places: [
        { id: 'obsidian-bridge', name: 'Obsidian Bridge', note: 'A glass-black span over a river of fire.' },
        { id: 'ember-forge', name: 'Ember Forge', note: 'Someone still works this anvil. You never see them.' },
        { id: 'lava-falls', name: 'Lava Falls', note: 'Molten rock pours from the dark like a waterfall.' },
      ],
    },
    {
      id: 'abyss',
      name: 'The Abyss',
      roster: [['shade', 'horror', 'shade'], ['horror', 'shade', 'horror'], ['shade', 'horror', 'devourer']],
      places: [
        { id: 'whispering-rift', name: 'Whispering Rift', note: 'A crack in the world that says your name.' },
        { id: 'starless-gate', name: 'Starless Gate', note: 'An archway onto nothing at all.' },
        { id: 'last-stair', name: 'The Last Stair', note: 'It goes down further than you can see. You go on.' },
      ],
    },
  ],

  gear: {
    kinds: {
      sword: { name: 'Sword', slot: 'weapon', attack: 1.2, swing: 1, armor: 0, dodge: 0, dodgePerTier: 0, crit: 0.05, critPerTier: 0 },
      maul: { name: 'Maul', slot: 'weapon', attack: 12, swing: 3, armor: 0, dodge: 0, dodgePerTier: 0, crit: 0.15, critPerTier: 0 },
      helm: { name: 'Helm', slot: 'head', attack: 0, swing: 0, armor: 0.3, dodge: 0, dodgePerTier: 0, crit: 0.03, critPerTier: 0.01 },
      mail: { name: 'Mail', slot: 'body', attack: 0, swing: 0, armor: 0.5, dodge: 0, dodgePerTier: 0, crit: 0, critPerTier: 0 },
      boots: { name: 'Boots', slot: 'feet', attack: 0, swing: 0, armor: 0.2, dodge: 0.05, dodgePerTier: 0.01, crit: 0, critPerTier: 0 },
    },
    materials: ['Wooden', 'Copper', 'Bronze', 'Iron', 'Steel', 'Silver', 'Mithril', 'Runed', 'Obsidian', 'Dragon'],
    floorsPerTier: 4,
    growth: 1.12,
    dropChance: 0.3,
    loot: {
      rat: {
        chance: 0.2,
        kinds: { sword: 2, helm: 2, mail: 1, boots: 3 },
        rare: 0.08,
        epic: 0.01,
        component: { component: 'hide', chance: 0.5, perTier: 1 },
      },
      goblin: {
        chance: 0.3,
        kinds: { sword: 3, maul: 1, helm: 2, mail: 2, boots: 2 },
        rare: 0.12,
        epic: 0.02,
        component: { component: 'scrap', chance: 0.5, perTier: 1 },
      },
      ogre: {
        chance: 0.75,
        kinds: { maul: 3, helm: 1, mail: 3 },
        rare: 0.25,
        epic: 0.06,
        component: { component: 'tusk', chance: 1, perTier: 2 },
      },
      bat: { chance: 0.2, kinds: { helm: 3, boots: 4, sword: 1 }, rare: 0.08, epic: 0.01, component: { component: 'hide', chance: 0.5, perTier: 1 } },
      myconid: { chance: 0.3, kinds: { sword: 2, helm: 3, mail: 1, boots: 3 }, rare: 0.12, epic: 0.02, component: { component: 'scrap', chance: 0.5, perTier: 1 } },
      troll: { chance: 0.75, kinds: { maul: 4, mail: 2, helm: 1 }, rare: 0.25, epic: 0.06, component: { component: 'tusk', chance: 1, perTier: 2 } },
      skeleton: { chance: 0.2, kinds: { sword: 3, helm: 2, boots: 1 }, rare: 0.08, epic: 0.01, component: { component: 'hide', chance: 0.5, perTier: 1 } },
      ghoul: { chance: 0.3, kinds: { sword: 1, helm: 2, mail: 4, boots: 1 }, rare: 0.12, epic: 0.02, component: { component: 'scrap', chance: 0.5, perTier: 1 } },
      wraith: { chance: 0.75, kinds: { mail: 3, helm: 3, maul: 1 }, rare: 0.25, epic: 0.06, component: { component: 'tusk', chance: 1, perTier: 2 } },
      imp: { chance: 0.2, kinds: { sword: 3, boots: 3, helm: 1 }, rare: 0.08, epic: 0.01, component: { component: 'hide', chance: 0.5, perTier: 1 } },
      salamander: { chance: 0.3, kinds: { sword: 3, maul: 2, mail: 1, boots: 2 }, rare: 0.12, epic: 0.02, component: { component: 'scrap', chance: 0.5, perTier: 1 } },
      golem: { chance: 0.75, kinds: { maul: 4, mail: 2 }, rare: 0.25, epic: 0.06, component: { component: 'tusk', chance: 1, perTier: 2 } },
      shade: { chance: 0.2, kinds: { sword: 2, helm: 2, mail: 1, boots: 3 }, rare: 0.1, epic: 0.02, component: { component: 'hide', chance: 0.5, perTier: 1 } },
      horror: { chance: 0.3, kinds: { sword: 3, maul: 1, helm: 2, mail: 2, boots: 2 }, rare: 0.15, epic: 0.03, component: { component: 'scrap', chance: 0.5, perTier: 1 } },
      devourer: { chance: 0.75, kinds: { maul: 3, helm: 1, mail: 3 }, rare: 0.3, epic: 0.08, component: { component: 'tusk', chance: 1, perTier: 2 } },
    },
    rarities: {
      rare: { name: 'Rare', power: 1.25, chancePoints: 0.02, value: 3, craftCost: 3 },
      epic: { name: 'Epic', power: 1.5, chancePoints: 0.04, value: 8, craftCost: 8 },
    },
    components: { hide: { name: 'Hide' }, scrap: { name: 'Scrap' }, tusk: { name: 'Tusk' } },
    chestComponentsPerTier: 1,
    recipes: {
      sword: { scrap: 6 },
      maul: { scrap: 8, tusk: 4 },
      helm: { scrap: 4, hide: 4 },
      mail: { scrap: 10 },
      boots: { hide: 8 },
    },
    recipeGrowth: 1.7,
    chestChance: 0.25,
    chestPosition: 0.45,
    chestGold: 2,
    chestLoot: { chance: 1, kinds: {}, rare: 0.3, epic: 0.08 },
    valueBase: 0.25,
    bagCap: 30,
    dodgeCap: 0.4,
    critCap: 0.5,
    critMultiplier: 2,
    sets: {
      cycle: ['keen', 'guard', 'swift'],
      themes: {
        guard: { name: 'Guard', two: 0.25, three: 0.5 },
        swift: { name: 'Swift', two: 0.1, three: 0.25 },
        keen: { name: 'Keen', two: 0.03, three: 0.08 },
      },
    },
  },

  logbook: {
    creatureChance: { quick: 0.04, middle: 0.06, heavy: 0.15 },
    placeChance: 1 / 4000,
    itemTiers: 10,
    attackPerCreature: 0.01,
    chestPerPlace: 0.01,
    goldPerItem: 0.002,
  },

  hometown: {
    floor: 2,
    stepsPerHomestone: 500,
    homestonesPerFloor: 1,
    buildings: {
      farm: { name: 'Farm', floor: 2, costs: [5] },
      stove: { name: 'Stove', floor: 5, costs: [10] },
      plot: { name: 'Farm plot', floor: 7, costs: [15, 33] },
    },
    crops: {
      sunroot: { name: 'Sunroot', floor: 2, growHours: 2, harvest: 3, potion: { herbs: 3, components: { hide: 2 }, brewHours: 1, attack: 1.2, speed: 1 } },
      glowcap: { name: 'Glowcap', floor: 13, growHours: 6, harvest: 3, potion: { herbs: 3, components: { hide: 3 }, brewHours: 3, attack: 1, speed: 1.25 } },
    },
    potionSteps: 2500,
    potionStepsMax: 7500,
    batch: 3,
    shelf: 6,
  },

  prestigeUnlockFloor: 10,
  prestigeHintSteps: 5000,
  prestigeBasePoints: 4,
  prestigePointGrowth: 1.4,
  permanentCostGrowth: 1.6,
  permanentBonus: { might: 0.2, vigor: 0.2, stride: 0.1, greed: 0.2 },
  legacy: { attackHpFactor: 1.15, speedFactor: 1.03, costBase: 5 },
  headStart: {
    costs: [2, 4, 8],
    levels: [
      { name: 'Wooden Sword', items: ['sword:1'] },
      { name: 'Wooden armor set', items: ['helm:1', 'mail:1', 'boots:1'] },
      { name: 'component pouch', components: { scrap: 12, hide: 14, tusk: 4 } },
    ],
  },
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
  legacy: number;
  headStart: number;
}

const grow = (base: number, growth: number, n: number) => base * growth ** n;

// ---- Hero ----

/** Damage per swing: base Attack plus the weapon's, times the Attack upgrades and Might. */
export function heroAttack(
  levels: StatLevels,
  perm: PermanentLevels,
  b: Balance = DEFAULT_BALANCE,
  weaponAttack = 0,
  bonus = 1,
): number {
  const raw = bonus * (b.heroAttack + weaponAttack) * b.attackGrowth ** levels.attack * (1 + b.permanentBonus.might * perm.might) * b.legacy.attackHpFactor ** perm.legacy;
  return Math.max(1, Math.round(raw));
}

export function heroMaxHp(levels: StatLevels, perm: PermanentLevels, b: Balance = DEFAULT_BALANCE): number {
  const raw = grow(b.heroHp, b.hpGrowth, levels.hp) * (1 + b.permanentBonus.vigor * perm.vigor) * b.legacy.attackHpFactor ** perm.legacy;
  return Math.max(1, Math.round(raw));
}

/** Distance moved per walking step, times the gear's Speed multiplier (a Swift set). Not rounded: fractional speed is fine. */
export function heroSpeed(levels: StatLevels, perm: PermanentLevels, b: Balance = DEFAULT_BALANCE, gearSpeed = 1): number {
  return gearSpeed * grow(b.heroSpeed, b.speedGrowth, levels.speed) * (1 + b.permanentBonus.stride * perm.stride) * b.legacy.speedFactor ** perm.legacy;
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

/** How much tougher (HP and attack) enemies past floor deepFrom are, on top of their normal growth. */
export const deepFactor = (floor: number, b: Balance = DEFAULT_BALANCE) => b.deepGrowth ** Math.max(0, floor - b.deepFrom);

/** The floor's base enemy numbers, before the enemy type's multipliers. */
export function floorEnemyHp(floor: number, b: Balance = DEFAULT_BALANCE): number {
  return grow(b.enemyBaseHp, b.enemyHpGrowth, floor - 1) * deepFactor(floor, b);
}

export function floorEnemyAttack(floor: number, b: Balance = DEFAULT_BALANCE): number {
  return grow(b.enemyBaseAttack, b.enemyAttackGrowth, floor - 1) * deepFactor(floor, b);
}

export function floorEnemyGold(floor: number, b: Balance = DEFAULT_BALANCE): number {
  return grow(b.enemyBaseGold, b.enemyGoldGrowth, floor - 1);
}

// ---- Biomes ----

/** Where a floor sits in the biomes: which biome, which lap (1 the first time through), and its place in the biome (1-based). */
export interface BiomePlace {
  biome: Biome;
  /** Index of the biome in Balance.biomes. */
  index: number;
  lap: number;
  floorInBiome: number;
}

export function biomePlace(floor: number, b: Balance = DEFAULT_BALANCE): BiomePlace {
  const per = Math.max(1, b.floorsPerBiome);
  const block = Math.floor((Math.max(1, floor) - 1) / per);
  const index = block % b.biomes.length;
  return {
    biome: b.biomes[index],
    index,
    lap: Math.floor(block / b.biomes.length) + 1,
    floorInBiome: ((Math.max(1, floor) - 1) % per) + 1,
  };
}

export function biomeAt(floor: number, b: Balance = DEFAULT_BALANCE): Biome {
  return biomePlace(floor, b).biome;
}

const ROMAN: readonly [number, string][] = [
  [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'],
  [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
];

function roman(n: number): string {
  let out = '';
  for (const [v, r] of ROMAN) for (; n >= v; n -= v) out += r;
  return out;
}

/** The biome's name on a floor, with a numeral from the second lap on ("Cellar II"). */
export function biomeName(floor: number, b: Balance = DEFAULT_BALANCE): string {
  const { biome, lap } = biomePlace(floor, b);
  return lap > 1 ? `${biome.name} ${roman(lap)}` : biome.name;
}

/** Which run of floorsPerBiome floors a floor is in, from 0: a repeated biome on a later lap is a different block. */
export function biomeBlock(floor: number, b: Balance = DEFAULT_BALANCE): number {
  return Math.floor((Math.max(1, floor) - 1) / Math.max(1, b.floorsPerBiome));
}

// ---- Enemy types ----

/** Id of the enemy type standing at spot `index` (0-based) on `floor`, from its biome's line-up. */
export function enemyTypeId(floor: number, index: number, b: Balance = DEFAULT_BALANCE): string {
  const { biome, floorInBiome } = biomePlace(floor, b);
  const line = biome.roster[(floorInBiome - 1) % biome.roster.length];
  const id = line?.[index];
  if (id === undefined || !(id in b.enemyTypes)) {
    throw new Error(`No enemy type for floor ${floor} spot ${index}`);
  }
  return id;
}

export function enemyType(floor: number, index: number, b: Balance = DEFAULT_BALANCE): EnemyType {
  return b.enemyTypes[enemyTypeId(floor, index, b)];
}

export function enemyMaxHp(floor: number, index: number, b: Balance = DEFAULT_BALANCE): number {
  return Math.max(1, Math.round(floorEnemyHp(floor, b) * enemyType(floor, index, b).hp));
}

export function enemyAttack(floor: number, index: number, b: Balance = DEFAULT_BALANCE): number {
  return Math.max(1, Math.round(floorEnemyAttack(floor, b) * enemyType(floor, index, b).attack));
}

export function enemyGold(floor: number, index: number, perm: PermanentLevels, b: Balance = DEFAULT_BALANCE, bonus = 1): number {
  const raw = bonus * floorEnemyGold(floor, b) * enemyType(floor, index, b).gold * (1 + b.permanentBonus.greed * perm.greed);
  return Math.max(1, Math.round(raw));
}

/** Ticks between the swings of the enemy at spot `index` on `floor`. */
export function enemyDodge(floor: number, index: number, b: Balance = DEFAULT_BALANCE): number {
  return enemyType(floor, index, b).dodge ?? 0;
}

export function enemyCrit(floor: number, index: number, b: Balance = DEFAULT_BALANCE): number {
  return enemyType(floor, index, b).crit ?? 0;
}

export function enemySwing(floor: number, index: number, b: Balance = DEFAULT_BALANCE): number {
  return Math.max(1, Math.round(enemyType(floor, index, b).swing));
}

// ---- Prestige ----

/** Legacy's total multipliers at a level: Attack and max HP, and Speed. */
export function legacyMultipliers(level: number, b: Balance = DEFAULT_BALANCE): { attackHp: number; speed: number } {
  return { attackHp: b.legacy.attackHpFactor ** level, speed: b.legacy.speedFactor ** level };
}

export function prestigePointsFor(deepestFloor: number, b: Balance = DEFAULT_BALANCE): number {
  if (deepestFloor < b.prestigeUnlockFloor) return 0;
  return Math.floor(grow(b.prestigeBasePoints, b.prestigePointGrowth, deepestFloor - b.prestigeUnlockFloor));
}

/** Points for the next level of a permanent upgrade: Legacy starts at legacy.costBase, the others at 1. */
export function permanentCost(key: PermanentKey, level: number, b: Balance = DEFAULT_BALANCE): number {
  if (key === 'headStart') return b.headStart.costs[level] ?? Infinity;
  const base = key === 'legacy' ? b.legacy.costBase : 1;
  return Math.ceil(base * b.permanentCostGrowth ** level - 1e-9);
}
