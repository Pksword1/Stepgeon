import {
  biomeAt,
  biomeBlock,
  biomeName,
  biomePlace,
  DEFAULT_BALANCE,
  enemyAttack,
  enemyDodge,
  enemyGold,
  enemyMaxHp,
  enemySwing,
  enemyType,
  enemyTypeId,
  floorEnemyHp,
  type Balance,
} from '../balance';
import { lootTable } from '../gear';

const b = DEFAULT_BALANCE;
const names = (floor: number) => [0, 1, 2].map((i) => enemyType(floor, i).name);
const noPerm = { might: 0, vigor: 0, stride: 0, greed: 0, legacy: 0, headStart: 0 };

describe('biomes', () => {
  it('groups floors into five biomes of 10', () => {
    expect(b.floorsPerBiome).toBe(10);
    expect(b.biomes.map((x) => x.name)).toEqual(['Cellar', 'Fungal Caves', 'Sunken Crypt', 'Magma Deep', 'The Abyss']);
    expect(biomeAt(1).name).toBe('Cellar');
    expect(biomeAt(10).name).toBe('Cellar');
    expect(biomeAt(11).name).toBe('Fungal Caves');
    expect(biomeAt(30).name).toBe('Sunken Crypt');
    expect(biomeAt(50).name).toBe('The Abyss');
  });

  it('repeats the biomes after the last, with a numeral', () => {
    expect(biomeName(50)).toBe('The Abyss');
    expect(biomeName(51)).toBe('Cellar II');
    expect(biomeName(53)).toBe('Cellar II');
    expect(biomeName(61)).toBe('Fungal Caves II');
    expect(biomeName(101)).toBe('Cellar III');
    expect(biomeName(451)).toBe('Cellar X');
    expect(biomePlace(53)).toMatchObject({ index: 0, lap: 2, floorInBiome: 3 });
  });

  it('a repeated biome has deeper enemies', () => {
    expect(names(53)).toEqual(names(3));
    expect(enemyMaxHp(53, 2)).toBe(Math.round(floorEnemyHp(53) * 2.2));
    expect(enemyMaxHp(53, 2)).toBeGreaterThan(enemyMaxHp(3, 2));
  });

  it('counts biome blocks so a later lap is a different block', () => {
    expect(biomeBlock(10)).toBe(0);
    expect(biomeBlock(11)).toBe(1);
    expect(biomeBlock(51)).toBe(5);
  });

  it('every biome has three line-ups of three known types in the quick/middle/heavy pattern', () => {
    for (const biome of b.biomes) {
      expect(biome.roster).toHaveLength(3);
      for (const line of biome.roster) {
        expect(line).toHaveLength(b.enemyPositions.length);
        for (const id of line) expect(b.enemyTypes[id]).toBeDefined();
      }
      const [a, c, d] = biome.roster;
      expect([a[0], a[2], c[1], d[0]].every((id) => id === a[0])).toBe(true);
      expect([a[1], c[0], c[2], d[1]].every((id) => id === a[1])).toBe(true);
      expect(new Set([a[0], a[1], d[2]]).size).toBe(3);
    }
  });

  it('keeps the Cellar as before: Rat, Goblin, Ogre with unchanged numbers', () => {
    expect(names(1)).toEqual(['Rat', 'Goblin', 'Rat']);
    expect(names(2)).toEqual(['Goblin', 'Rat', 'Goblin']);
    expect(names(3)).toEqual(['Rat', 'Goblin', 'Ogre']);
    expect(b.enemyTypes.rat).toMatchObject({ name: 'Rat', hp: 0.6, attack: 0.5, gold: 0.6, swing: 1, dodge: 0.1 });
    expect(b.enemyTypes.goblin).toMatchObject({ name: 'Goblin', hp: 1, attack: 2, gold: 1, swing: 2, crit: 0.1 });
    expect(b.enemyTypes.ogre).toMatchObject({ name: 'Ogre', hp: 2.2, attack: 5, gold: 2.5, swing: 4 });
    // Floors 1-10 cycle the three line-ups from floor 1, as before biomes.
    const old = [['rat', 'goblin', 'rat'], ['goblin', 'rat', 'goblin'], ['rat', 'goblin', 'ogre']];
    for (let f = 1; f <= 10; f++) expect([0, 1, 2].map((i) => enemyTypeId(f, i))).toEqual(old[(f - 1) % 3]);
  });

  it('restarts the line-ups at each biome: floors 10 and 11 both use the first', () => {
    expect(names(11)).toEqual(['Spore Bat', 'Myconid', 'Spore Bat']);
    expect(names(13)).toEqual(['Spore Bat', 'Myconid', 'Cave Troll']);
    expect(names(23)[2]).toBe('Wraith');
    expect(enemySwing(23, 2)).toBe(3);
    expect(names(33)).toEqual(['Fire Imp', 'Salamander', 'Magma Golem']);
    expect(names(43)).toEqual(['Shade', 'Horror', 'Devourer']);
  });

  it("floor 11's first enemy is a Spore Bat that dodges 20%", () => {
    expect(enemyMaxHp(11, 0)).toBe(Math.round(floorEnemyHp(11) * 0.45));
    expect(enemyDodge(11, 0)).toBe(0.2);
  });

  it('pays gold by spot role like the Cellar', () => {
    for (let f = 11; f <= 50; f++)
      for (let i = 0; i < 3; i++) {
        const cellar = ((f - 1) % 10) + 1;
        expect(enemyType(f, i, b).gold).toBe(enemyType(cellar, i, b).gold);
      }
    expect(enemyGold(13, 2, noPerm)).toBeGreaterThan(0);
  });

  it('works with a balance of one biome', () => {
    const one: Balance = { ...b, biomes: [{ id: 'only', name: 'Only', roster: [['rat', 'rat', 'rat']] }] };
    expect(biomeName(11, one)).toBe('Only II');
    expect(enemyAttack(11, 0, one)).toBeGreaterThan(0);
  });
});

describe('biome loot', () => {
  const roles = (biome: number) => {
    const line = b.biomes[biome].roster;
    return { quick: line[0][0], middle: line[0][1], heavy: line[2][2] };
  };

  it('every type has a loot table naming only real kinds and components', () => {
    for (const id of Object.keys(b.enemyTypes)) {
      const t = b.gear.loot[id];
      expect(t).toBeDefined();
      for (const kind of Object.keys(t.kinds)) expect(b.gear.kinds[kind]).toBeDefined();
      if (t.component) expect(b.gear.components[t.component.component]).toBeDefined();
    }
  });

  it('drop chance and component follow the spot role', () => {
    const cellar = roles(0);
    for (let i = 1; i < b.biomes.length; i++) {
      const r = roles(i);
      for (const role of ['quick', 'middle', 'heavy'] as const) {
        const t = lootTable(r[role]);
        const c = lootTable(cellar[role]);
        expect(t.chance).toBe(c.chance);
        expect(t.component).toEqual(c.component);
      }
    }
  });

  it('Ghouls drop Mail most', () => {
    const kinds = lootTable('ghoul').kinds;
    const top = Object.entries(kinds).sort((x, y) => y[1] - x[1])[0][0];
    expect(top).toBe('mail');
  });

  it('the Abyss has better rarity odds than the Cellar', () => {
    const a = roles(4);
    const c = roles(0);
    for (const role of ['quick', 'middle', 'heavy'] as const) {
      expect(lootTable(a[role]).rare).toBeGreaterThan(lootTable(c[role]).rare);
      expect(lootTable(a[role]).epic).toBeGreaterThan(lootTable(c[role]).epic);
    }
  });
});
