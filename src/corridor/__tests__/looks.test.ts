import { DEFAULT_BALANCE } from '@/game';

import { BARE_LOOK, biomePalette, enemyLook, heroLook, LOOKS, MATERIAL_LOOKS, materialLook, PALETTES, RARITY_TRIM, SET_COLOURS } from '../looks';

describe('corridor looks', () => {
  it('has a palette for every biome, and the Cellar keeps the old stone', () => {
    for (const biome of DEFAULT_BALANCE.biomes) expect(PALETTES[biome.id]).toBeDefined();
    expect(biomePalette(1).wall).toEqual([92, 78, 120]);
    expect(biomePalette(11)).toBe(PALETTES.caves);
    expect(biomePalette(21)).toBe(PALETTES.crypt);
    expect(biomePalette(51)).toBe(PALETTES.cellar);
  });

  it('draws every enemy type with the shape of its spot role', () => {
    const shapes = { quick: 'critter', middle: 'humanoid', heavy: 'brute' } as const;
    for (const biome of DEFAULT_BALANCE.biomes) {
      const [a, , c] = biome.roster;
      expect(enemyLook(a[0]).shape).toBe(shapes.quick);
      expect(enemyLook(a[1]).shape).toBe(shapes.middle);
      expect(enemyLook(c[2]).shape).toBe(shapes.heavy);
    }
    for (const id of Object.keys(DEFAULT_BALANCE.enemyTypes)) expect(LOOKS[id]).toBeDefined();
  });

  it('gives every enemy type its own figure', () => {
    const ids = Object.keys(DEFAULT_BALANCE.enemyTypes);
    const figures = ids.map((id) => enemyLook(id).figure);
    expect(new Set(figures).size).toBe(ids.length);
    expect(enemyLook('bat').figure).toBe('bat');
    expect(enemyLook('bat').shape).toBe('critter');
    expect(enemyLook('skeleton').figure).not.toBe(enemyLook('rat').figure);
  });

  it('dresses each biome its own way, with its own light and chest', () => {
    const looks = DEFAULT_BALANCE.biomes.map((biome) => PALETTES[biome.id]);
    for (const key of ['texture', 'lamp'] as const) expect(new Set(looks.map((l) => l[key])).size).toBe(looks.length);
    expect(new Set(looks.map((l) => l.chest.body.join())).size).toBe(looks.length);
    expect(biomePalette(3)).toMatchObject({ texture: 'brick', lamp: 'torch', motes: null });
    expect(biomePalette(13)).toMatchObject({ texture: 'rock', lamp: 'mushroom', motes: 'spores' });
    expect(biomePalette(33)).toMatchObject({ texture: 'basalt', lamp: 'lava', motes: 'embers' });
  });

  it('dresses the repeated biomes like the first round', () => {
    expect(biomePalette(53)).toBe(biomePalette(3));
    expect(biomePalette(103)).toBe(biomePalette(3));
    expect(biomePalette(95)).toBe(PALETTES.abyss);
  });
});

describe('gear on the hero', () => {
  const eq = (weapon: string | null, head: string | null, body: string | null, feet: string | null) => ({ weapon, head, body, feet });

  it('has a look for every material, and tiers past the last keep the last', () => {
    expect(MATERIAL_LOOKS).toHaveLength(DEFAULT_BALANCE.gear.materials.length);
    expect(new Set(MATERIAL_LOOKS.map((m) => m.base.join())).size).toBe(MATERIAL_LOOKS.length);
    expect(materialLook(12)).toBe(MATERIAL_LOOKS[9]);
    expect(heroLook(eq('sword:12', null, null, null)).weapon?.material).toBe(MATERIAL_LOOKS[9]);
  });

  it('draws empty slots and corrupt ids bare', () => {
    expect(heroLook(eq(null, null, null, null))).toEqual(BARE_LOOK);
    expect(heroLook(eq('nope:1', 'sword:1', null, null))).toEqual(BARE_LOOK);
  });

  it('takes each piece\'s kind, material and rarity trim', () => {
    const look = heroLook(eq('maul:2:rare', 'helm:4', 'mail:3:epic', 'boots:2'));
    expect(look.weapon).toMatchObject({ kind: 'maul', tier: 2, material: MATERIAL_LOOKS[1], trim: RARITY_TRIM.rare, epic: false });
    expect(look.head).toMatchObject({ kind: 'helm', material: MATERIAL_LOOKS[3], trim: null });
    expect(look.body).toMatchObject({ trim: RARITY_TRIM.epic, epic: true });
    expect(look.set).toBeNull();
  });

  it('shows a set emblem in its theme colour with the piece count', () => {
    expect(heroLook(eq(null, 'helm:1', 'mail:1', 'boots:1')).set).toEqual({ colour: SET_COLOURS.keen, pieces: 3 });
    expect(heroLook(eq(null, 'helm:2', 'mail:2:rare', null)).set).toEqual({ colour: SET_COLOURS.guard, pieces: 2 });
    for (const theme of DEFAULT_BALANCE.gear.sets.cycle) expect(SET_COLOURS[theme]).toBeDefined();
  });
});
