/**
 * Colours for the corridor: a palette per biome and a look per enemy type.
 * Pure data (no Skia), so tests can check every biome and type has one.
 * Vector art drawn in draw.ts from these tables (V3: a texture, light, chest
 * and particles per biome, a figure per enemy type).
 */
import { biomeAt, DEFAULT_BALANCE, wornItem, wornSet, type Balance, type Equipment, type Slot } from '@/game';

export type RGB = readonly [number, number, number];

export interface BiomePalette {
  wall: RGB;
  wall2: RGB;
  floor: RGB;
  floor2: RGB;
  ceil: RGB;
  seam: RGB;
  /** Torch glow and flame. */
  light: RGB;
  /** The biome's own detail colour: moss, water, lava, runes. */
  accent: RGB;
  /** How the walls, floor and ceiling are dressed. */
  texture: BiomeTexture;
  /** What lights the corridor. */
  lamp: LampKind;
  /** What drifts in the air, if anything. */
  motes: MoteKind | null;
  chest: ChestLook;
}

/**
 * brick: Cellar brick courses, ceiling beams. rock: lumpy cave rock, moss, stalactites.
 * crypt: big stone blocks, burial niches with skulls, shallow water.
 * basalt: basalt columns with glowing cracks, a lava channel. void: walls fading into dark, runes, glowing gaps.
 */
export type BiomeTexture = 'brick' | 'rock' | 'crypt' | 'basalt' | 'void';
/** torch: on the wall. mushroom: glowing caps on the floor. brazier: a bowl of fire on the wall. lava: the channel and cracks glow. wisp: floating lights. */
export type LampKind = 'torch' | 'mushroom' | 'brazier' | 'lava' | 'wisp';
export type MoteKind = 'spores' | 'embers' | 'motes';

/** A treasure chest in the biome's materials. */
export interface ChestLook {
  /** Box and lid. */
  body: RGB;
  /** Bands, corners and lock. */
  metal: RGB;
  /** Light from inside when it opens. */
  glow: RGB;
}

const chest = (body: RGB, metal: RGB, glow: RGB = [255, 215, 110]): ChestLook => ({ body, metal, glow });

export const PALETTES: Readonly<Record<string, BiomePalette>> = {
  cellar: {
    wall: [92, 78, 120], wall2: [80, 67, 106], floor: [58, 48, 74], floor2: [50, 41, 64], ceil: [34, 28, 46], seam: [22, 17, 31],
    light: [255, 190, 90], accent: [120, 84, 52], texture: 'brick', lamp: 'torch', motes: null,
    chest: chest([128, 82, 42], [150, 150, 160]),
  },
  caves: {
    wall: [48, 96, 92], wall2: [40, 84, 80], floor: [38, 62, 56], floor2: [32, 54, 48], ceil: [20, 36, 36], seam: [10, 22, 22],
    light: [90, 230, 255], accent: [80, 150, 70], texture: 'rock', lamp: 'mushroom', motes: 'spores',
    chest: chest([96, 84, 48], [200, 120, 70], [150, 255, 230]),
  },
  crypt: {
    wall: [96, 104, 118], wall2: [84, 92, 106], floor: [62, 66, 76], floor2: [54, 58, 68], ceil: [30, 33, 40], seam: [18, 20, 26],
    light: [170, 255, 170], accent: [50, 90, 100], texture: 'crypt', lamp: 'brazier', motes: null,
    chest: chest([120, 124, 132], [190, 160, 80], [190, 255, 190]),
  },
  magma: {
    wall: [74, 56, 54], wall2: [62, 46, 44], floor: [64, 40, 34], floor2: [54, 34, 30], ceil: [36, 18, 16], seam: [22, 10, 8],
    light: [255, 140, 40], accent: [255, 110, 30], texture: 'basalt', lamp: 'lava', motes: 'embers',
    chest: chest([48, 40, 40], [230, 180, 70], [255, 170, 60]),
  },
  abyss: {
    wall: [44, 30, 62], wall2: [36, 24, 52], floor: [28, 20, 40], floor2: [24, 16, 34], ceil: [14, 10, 22], seam: [6, 4, 12],
    light: [240, 80, 220], accent: [200, 90, 255], texture: 'void', lamp: 'wisp', motes: 'motes',
    chest: chest([214, 204, 186], [150, 70, 200], [240, 120, 255]),
  },
};

export function biomePalette(floor: number, b: Balance = DEFAULT_BALANCE): BiomePalette {
  return PALETTES[biomeAt(floor, b).id] ?? PALETTES.cellar;
}

/** The shape an enemy is drawn with: one per spot role (quick, middle, heavy). */
export type EnemyShape = 'critter' | 'humanoid' | 'brute';

/**
 * The figure an enemy is drawn as: its own silhouette on top of its role's size.
 * Rat, Spore Bat, Skeleton, Fire Imp, Shade (quick); Goblin, Myconid, Ghoul, Salamander, Horror (middle);
 * Ogre, Cave Troll, Wraith, Magma Golem, Devourer (heavy).
 */
export type EnemyFigure =
  | 'rat' | 'bat' | 'skeleton' | 'imp' | 'shade'
  | 'goblin' | 'myconid' | 'ghoul' | 'salamander' | 'horror'
  | 'ogre' | 'troll' | 'wraith' | 'golem' | 'devourer';

export interface EnemyLook {
  shape: EnemyShape;
  figure: EnemyFigure;
  body: RGB;
  /** Tail, belt or band. */
  trim: RGB;
  eye: RGB;
  /** Knife or club. */
  weapon: RGB;
}

const look = (shape: EnemyShape, figure: EnemyFigure, body: RGB, trim: RGB, eye: RGB, weapon: RGB = [150, 150, 160]): EnemyLook => ({
  shape,
  figure,
  body,
  trim,
  eye,
  weapon,
});

export const LOOKS: Readonly<Record<string, EnemyLook>> = {
  rat: look('critter', 'rat', [120, 110, 105], [170, 120, 120], [255, 80, 80]),
  goblin: look('humanoid', 'goblin', [86, 140, 70], [110, 80, 50], [255, 213, 74]),
  ogre: look('brute', 'ogre', [150, 105, 75], [90, 60, 40], [255, 122, 58], [100, 75, 50]),
  bat: look('critter', 'bat', [110, 90, 140], [180, 140, 200], [120, 255, 200]),
  myconid: look('humanoid', 'myconid', [190, 120, 140], [230, 220, 200], [255, 255, 180], [120, 100, 80]),
  troll: look('brute', 'troll', [138, 152, 96], [60, 70, 60], [255, 230, 90], [110, 100, 90]),
  skeleton: look('critter', 'skeleton', [220, 215, 200], [180, 175, 160], [120, 200, 255]),
  ghoul: look('humanoid', 'ghoul', [120, 140, 120], [70, 60, 60], [200, 255, 120]),
  wraith: look('brute', 'wraith', [140, 150, 190], [80, 80, 120], [170, 255, 255], [110, 110, 140]),
  imp: look('critter', 'imp', [220, 80, 50], [255, 170, 60], [255, 240, 120]),
  salamander: look('humanoid', 'salamander', [230, 110, 40], [120, 50, 30], [255, 255, 150]),
  golem: look('brute', 'golem', [118, 100, 92], [255, 120, 40], [255, 200, 60], [90, 70, 60]),
  shade: look('critter', 'shade', [60, 50, 80], [140, 80, 160], [255, 60, 220]),
  horror: look('humanoid', 'horror', [110, 60, 120], [60, 30, 70], [255, 80, 80]),
  devourer: look('brute', 'devourer', [80, 40, 90], [40, 20, 50], [255, 60, 200], [70, 50, 80]),
};

export function enemyLook(type: string): EnemyLook {
  return LOOKS[type] ?? LOOKS.goblin;
}

/**
 * How worn gear looks on the hero (V2): a colour pair per material tier, a
 * trim colour per rarity and a colour per set theme. Tiers past the last
 * material ("Dragon +1" …) keep the last look.
 */
export interface MaterialLook {
  /** Main colour of the blade, maul head, helm, pauldrons and boots. */
  base: RGB;
  /** Edge highlight. */
  shine: RGB;
  /** Runes or embers that glow on the piece, if any. */
  glow: RGB | null;
}

const mat = (base: RGB, shine: RGB, glow: RGB | null = null): MaterialLook => ({ base, shine, glow });

/** By tier, from 1: Wooden, Copper, Bronze, Iron, Steel, Silver, Mithril, Runed, Obsidian, Dragon. */
export const MATERIAL_LOOKS: readonly MaterialLook[] = [
  mat([116, 82, 50], [152, 114, 76]),
  mat([214, 108, 56], [255, 178, 130]),
  mat([186, 156, 52], [242, 216, 120]),
  mat([112, 114, 122], [162, 164, 174]),
  mat([146, 160, 182], [206, 216, 232]),
  mat([196, 200, 212], [248, 250, 255]),
  mat([140, 206, 214], [214, 252, 255]),
  mat([72, 82, 104], [124, 134, 156], [90, 220, 255]),
  mat([38, 30, 52], [116, 84, 156]),
  mat([150, 36, 36], [236, 176, 70], [255, 140, 40]),
];

export const materialLook = (tier: number): MaterialLook =>
  MATERIAL_LOOKS[Math.min(MATERIAL_LOOKS.length, Math.max(1, tier)) - 1];

/** Trim, gem and plume colour by rarity (Common has none). */
export const RARITY_TRIM: Readonly<Record<'rare' | 'epic', RGB>> = {
  rare: [80, 160, 255],
  epic: [206, 110, 255],
};

/** The set emblem on the cape, by theme. */
export const SET_COLOURS: Readonly<Record<string, RGB>> = {
  keen: [255, 210, 80],
  guard: [90, 160, 255],
  swift: [110, 230, 140],
};

/** One worn piece as drawn: its kind, material look and rarity trim. */
export interface PieceLook {
  kind: string;
  tier: number;
  material: MaterialLook;
  trim: RGB | null;
  /** Epic pieces shimmer. */
  epic: boolean;
}

/** Everything the hero sprite needs from the worn gear. Empty slots are null (bare hands, hood, cloth). */
export interface HeroLook {
  weapon: PieceLook | null;
  head: PieceLook | null;
  body: PieceLook | null;
  feet: PieceLook | null;
  /** A worn set (2 or 3 pieces of one material): its emblem colour and piece count. */
  set: { colour: RGB; pieces: number } | null;
}

function piece(eq: Equipment, slot: Slot, b: Balance): PieceLook | null {
  const item = wornItem(eq, slot, b);
  if (!item) return null;
  return {
    kind: item.kind,
    tier: item.tier,
    material: materialLook(item.tier),
    trim: item.rarity === 'common' ? null : RARITY_TRIM[item.rarity],
    epic: item.rarity === 'epic',
  };
}

export function heroLook(eq: Equipment, b: Balance = DEFAULT_BALANCE): HeroLook {
  const set = wornSet(eq, b);
  return {
    weapon: piece(eq, 'weapon', b),
    head: piece(eq, 'head', b),
    body: piece(eq, 'body', b),
    feet: piece(eq, 'feet', b),
    set: set ? { colour: SET_COLOURS[set.theme] ?? SET_COLOURS.keen, pieces: set.pieces } : null,
  };
}

/** The bare hero: no gear at all. */
export const BARE_LOOK: HeroLook = { weapon: null, head: null, body: null, feet: null, set: null };
