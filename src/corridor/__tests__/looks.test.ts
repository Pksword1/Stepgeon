import { DEFAULT_BALANCE } from '@/game';

import { biomePalette, enemyLook, LOOKS, PALETTES } from '../looks';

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
});
