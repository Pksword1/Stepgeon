import { DEFAULT_BALANCE, type Balance } from '../balance';
import { componentList, craft, craftBlock, craftTier, gatheredLine, recipeCost, recipes } from '../crafting';
import { applySteps, blackout, chestComponents } from '../delve';
import { beats, getItem, noComponents, noEquipment, outclasses, takeItem, type LootTable } from '../gear';
import { prestige } from '../prestige';
import { deserialize, initialState, serialize } from '../state';
import type { GameState } from '../types';

/** Floors of 100 with one weak enemy at the halfway mark; a strong hero; one floor per tier. */
const DUNGEON: Balance = {
  ...DEFAULT_BALANCE,
  heroHp: 1000,
  heroAttack: 1000,
  floorBaseLength: 100,
  floorLengthGrowth: 1,
  enemyPositions: [0.5],
  enemyBaseHp: 5,
  enemyHpGrowth: 1,
  enemyBaseAttack: 1,
  enemyAttackGrowth: 1,
  enemyTypes: { grunt: { name: 'Grunt', hp: 1, attack: 1, gold: 1, swing: 1 } },
  biomes: [{ id: 'test', name: 'Test', roster: [['grunt']] }],
};
const parts = (component: LootTable['component']): Balance => ({
  ...DUNGEON,
  gear: {
    ...DUNGEON.gear,
    floorsPerTier: 1,
    chestChance: 0,
    loot: { grunt: { chance: 0, kinds: {}, rare: 0, epic: 0, component } },
  },
});

const at = (deepestFloor: number, components: Partial<Record<string, number>>, over: Partial<GameState> = {}): GameState => ({
  ...initialState(),
  deepestFloor,
  components: { ...noComponents(), ...components } as Record<string, number>,
  ...over,
});

describe('component drops', () => {
  it('a beaten enemy drops its component, the floor tier times perTier', () => {
    const b = parts({ component: 'hide', chance: 1, perTier: 2 });
    const one = applySteps(initialState(b), 51, b); // walk 50, one tick to win on floor 1
    expect(one.state.components).toEqual({ hide: 2, scrap: 0, tusk: 0 });
    expect(one.report.componentsGained).toEqual({ hide: 2 });
    // Floor 3 is tier 3 here: 6 more.
    const three = applySteps({ ...initialState(b), floor: 3, deepestFloor: 3 }, 51, b);
    expect(three.state.components.hide).toBe(6);
  });

  it('a chance of 0 drops nothing and draws nothing; a chance of 1 draws nothing', () => {
    for (const chance of [0, 1]) {
      const b = parts({ component: 'scrap', chance, perTier: 1 });
      const s = initialState(b, 7);
      const after = applySteps(s, 51, b).state;
      expect(after.rng).toBe(s.rng);
      expect(after.components.scrap).toBe(chance);
    }
  });

  it('a chance in between is drawn from the saved random numbers, the same in bulk and step by step', () => {
    const b = parts({ component: 'tusk', chance: 0.5, perTier: 1 });
    const bulk = applySteps(initialState(b, 3), 5000, b).state;
    let single = initialState(b, 3);
    for (let i = 0; i < 5000; i++) single = applySteps(single, 1, b).state;
    expect(bulk).toEqual(single);
    // About half of ~49 kills dropped one Tusk each (tier = floor, so more deeper).
    expect(bulk.components.tusk).toBeGreaterThan(0);
  });

  it('with the real balance Rats drop Hide, Goblins Scrap and Ogres always drop 2 Tusk a tier', () => {
    const g = DEFAULT_BALANCE.gear.loot;
    expect(g.rat.component).toMatchObject({ component: 'hide' });
    expect(g.goblin.component).toMatchObject({ component: 'scrap' });
    expect(g.ogre.component).toEqual({ component: 'tusk', chance: 1, perTier: 2 });
  });

  it('chests hold the floor tier of every component', () => {
    expect(chestComponents(9)).toEqual({ hide: 3, scrap: 3, tusk: 3 });
    const b: Balance = { ...DUNGEON, gear: { ...DUNGEON.gear, chestChance: 1, dropChance: 0, floorsPerTier: 1 } };
    const s = { ...initialState(b), floor: 2, deepestFloor: 2, chest: true };
    const opened = applySteps(s, 46, b); // 45 to the chest, 1 to open
    expect(opened.report.chestsOpened).toBe(1);
    expect(opened.state.components).toEqual({ hide: 2, scrap: 2, tusk: 2 });
  });

  it('blackout keeps components; prestige clears them', () => {
    const s = at(12, { hide: 12, scrap: 3 });
    expect(blackout(s).components).toEqual(s.components);
    expect(prestige(s).components).toEqual({ hide: 0, scrap: 0, tusk: 0 });
  });
});

describe('recipes', () => {
  it('Common Wooden recipes; Rare 3 times, Epic 8 times', () => {
    expect(recipeCost('sword', 1, 'common')).toEqual({ scrap: 6 });
    expect(recipeCost('maul', 1, 'common')).toEqual({ scrap: 8, tusk: 4 });
    expect(recipeCost('helm', 1, 'common')).toEqual({ scrap: 4, hide: 4 });
    expect(recipeCost('mail', 1, 'common')).toEqual({ scrap: 10 });
    expect(recipeCost('boots', 1, 'common')).toEqual({ hide: 8 });
    expect(recipeCost('boots', 1, 'rare')).toEqual({ hide: 24 });
    expect(recipeCost('boots', 1, 'epic')).toEqual({ hide: 64 });
  });

  it('cost grows with the tier', () => {
    const g = DEFAULT_BALANCE.gear.recipeGrowth;
    expect(recipeCost('boots', 2, 'common')).toEqual({ hide: Math.ceil(8 * g) });
    expect(recipeCost('boots', 5, 'common')!.hide).toBeGreaterThan(recipeCost('boots', 4, 'common')!.hide);
    expect(recipeCost('nope', 1, 'common')).toBeNull();
  });
});

describe('crafting', () => {
  const boots2 = recipeCost('boots', 2, 'common')!.hide;

  it('spends the components and puts the item on; the worn one goes to the bag', () => {
    const s = at(7, { hide: boots2 + 2 }, { equipment: { ...noEquipment(), feet: 'boots:1' } });
    expect(craftTier(s)).toBe(2);
    const done = craft(s, 'boots:2');
    expect(done.components.hide).toBe(2);
    expect(done.equipment.feet).toBe('boots:2');
    expect(done.bag).toEqual(['boots:1']);
    expect(done.gold).toBe(s.gold); // no gold cost
  });

  it('only the tier of the run deepest floor', () => {
    const s = at(7, { hide: 999, scrap: 999, tusk: 999 });
    expect(craftBlock(s, 'boots:3')).toBe('tier');
    expect(craftBlock(s, 'boots:1')).toBe('tier');
    expect(craft(s, 'boots:3')).toBe(s);
  });

  it('not an item the hero owns, but a rarer one of it', () => {
    const s = at(5, { scrap: 999 }, { bag: ['sword:2'] });
    expect(craftBlock(s, 'sword:2')).toBe('owned');
    expect(craftBlock(s, 'sword:2:rare')).toBeNull();
    expect(craft(s, 'sword:2:rare').equipment.weapon).toBe('sword:2:rare');
  });

  it('nothing changes when short of components', () => {
    const s = at(5, { hide: boots2 - 1 });
    expect(craftBlock(s, 'boots:2')).toBe('short');
    expect(craft(s, 'boots:2')).toBe(s);
  });

  it('the bag cap applies to the item it replaces', () => {
    const b: Balance = { ...DEFAULT_BALANCE, gear: { ...DEFAULT_BALANCE.gear, bagCap: 1 } };
    const s = at(1, { hide: 24 }, { equipment: { ...noEquipment(), feet: 'boots:1' }, bag: ['helm:1'] });
    const done = craft(s, 'boots:1:rare', b);
    expect(done.equipment.feet).toBe('boots:1:rare');
    expect(done.bag).toHaveLength(1);
    expect(done.gold).toBeGreaterThan(0);
  });

  it('lists the five recipes of the craft tier in the chosen rarity', () => {
    const s = at(5, { hide: 999, scrap: 999, tusk: 999 }, { equipment: { ...noEquipment(), weapon: 'maul:2:rare' } });
    const list = recipes(s, 'rare');
    expect(list.map((r) => r.id)).toEqual(['sword:2:rare', 'maul:2:rare', 'helm:2:rare', 'mail:2:rare', 'boots:2:rare']);
    expect(list.find((r) => r.id === 'maul:2:rare')!.block).toBe('owned');
    expect(list[0].item).toEqual(getItem('sword:2:rare'));
  });

  it('names components for the card', () => {
    expect(componentList({ tusk: 2, hide: 6, scrap: 4 })).toBe('6 Hide, 4 Scrap, 2 Tusk');
    expect(gatheredLine({ scrap: 3, hide: 0 })).toBe('Gathered 3 Scrap');
    expect(gatheredLine({})).toBeNull();
  });
});

describe('save', () => {
  it('saves components and components on the card', () => {
    const s = at(3, { hide: 5, tusk: 1 });
    expect(deserialize(serialize(s))).toEqual(s);
  });

  it('loads a version 9 save with no components and none on the card', () => {
    const { components: _omit, ...rest } = { ...initialState(), floor: 6, equipment: { ...noEquipment(), feet: 'boots:2' } };
    const card = {
      steps: 10, fromFloor: 6, toFloor: 6, deepestFloor: 6, floorsCleared: 0, enemiesDefeated: 0, goldEarned: 0, blackouts: 0,
      itemsFound: [], chestsOpened: 0, itemsSold: 0, saleGold: 0, since: '2026-12-13T08:00:00.000Z',
    };
    const s = deserialize(JSON.stringify({ ...rest, walkReport: card, version: 9 }));
    expect(s).toMatchObject({ version: 13, floor: 6, equipment: { feet: 'boots:2' }, components: { hide: 0, scrap: 0, tusk: 0 } });
    expect(s.walkReport?.componentsGained).toEqual({});
  });

  it('a save with an unknown component or a bad count is invalid', () => {
    const fresh = deserialize(null, 1);
    for (const components of [{ gems: 1 }, { hide: -1 }, { hide: 1.5 }]) {
      const s = deserialize(JSON.stringify({ ...initialState(), gold: 77, components }), 1);
      expect(s).toEqual(fresh);
    }
  });
});

describe('auto-equip compares armor by stats', () => {
  it('Epic Copper Boots (10% dodge) go on over Bronze Boots (7%)', () => {
    const s = { ...initialState(), equipment: { ...noEquipment(), feet: 'boots:3' } };
    expect(getItem('boots:2:epic')).toMatchObject({ armor: 0, dodge: 0.1 });
    expect(getItem('boots:3')).toMatchObject({ armor: 0, dodge: 0.07 });
    expect(takeItem(s, 'boots:2:epic')).toMatchObject({ equipment: { feet: 'boots:2:epic' }, bag: ['boots:3'] });
  });

  it('more armor wins before dodge and crit; a tie stays in the bag', () => {
    expect(outclasses(getItem('mail:4')!, getItem('mail:1:epic')!)).toBe(true); // 2 armor vs 1
    expect(outclasses(getItem('mail:1:epic')!, getItem('mail:1:rare')!)).toBe(true); // same armor, more dodge
    expect(beats(getItem('mail:1')!, getItem('mail:1')!)).toBe(false);
  });

  it('weapons still go by tier, then rarity', () => {
    expect(beats(getItem('maul:1')!, getItem('sword:1')!)).toBe(false);
    expect(beats(getItem('sword:2')!, getItem('maul:1:epic')!)).toBe(true);
  });
});
