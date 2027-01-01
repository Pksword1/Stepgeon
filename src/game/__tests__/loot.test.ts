import { DEFAULT_BALANCE, floorEnemyGold, type Balance } from '../balance';
import { applySteps, applyStepsWithTimeline, blackout, chestPosition } from '../delve';
import {
  compareItems,
  describeItem,
  foundLine,
  gainItem,
  getItem,
  itemValue,
  lootItem,
  lootTable,
  noEquipment,
  soldLine,
  takeItem,
  type LootTable,
} from '../gear';
import { prestige } from '../prestige';
import { mergeReports } from '../report';
import { deserialize, initialState, serialize } from '../state';
import type { GameState } from '../types';

/** Floors of 100 with one weak enemy at the halfway mark; a strong hero. */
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

const withGear = (b: Balance, gear: Partial<Balance['gear']>): Balance => ({ ...b, gear: { ...b.gear, ...gear } });
/** Every floor has a chest; no drops from the Grunt. */
const CHESTS = withGear(DUNGEON, { chestChance: 1, dropChance: 0 });
const NO_CHESTS = withGear(DUNGEON, { chestChance: 0 });

function stepByStep(state: GameState, steps: number, b: Balance): GameState {
  let s = state;
  for (let i = 0; i < steps; i++) s = applySteps(s, 1, b).state;
  return s;
}

describe('rarities', () => {
  it('names a Rare or Epic item and keeps Common ids as they were', () => {
    expect(getItem('maul:4')?.name).toBe('Iron Maul');
    expect(getItem('maul:4:rare')?.name).toBe('Rare Iron Maul');
    expect(getItem('maul:4:epic')).toMatchObject({ name: 'Epic Iron Maul', rarity: 'epic', tier: 4 });
    for (const id of ['maul:4:common', 'maul:4:legendary', 'maul:4:', 'maul:rare']) expect(getItem(id)).toBeNull();
  });

  it('has fixed stats: rarer is better, and points go to the chances the kind has (Mail: dodge)', () => {
    const show = (id: string) => describeItem(getItem(id)!);
    expect(show('maul:4')).toBe('+47 Attack · every 3rd step · 15% crit');
    expect(show('maul:4:rare')).toBe('+58 Attack · every 3rd step · 17% crit');
    expect(show('maul:4:epic')).toBe('+70 Attack · every 3rd step · 19% crit');
    expect(getItem('maul:4:rare')).toEqual(getItem('maul:4:rare'));
    const mail = ['mail:6', 'mail:6:rare', 'mail:6:epic'].map((id) => getItem(id)!.armor);
    expect(mail[1]).toBeGreaterThan(mail[0]);
    expect(mail[2]).toBeGreaterThan(mail[1]);
    expect(getItem('mail:6:epic')).toMatchObject({ dodge: 0.04, crit: 0 });
    // Rarity shows on low-tier Mail even though its armor rounds the same.
    expect(['mail:1', 'mail:1:rare', 'mail:1:epic'].map(show)).toEqual(['1 armor', '1 armor · 2% dodge', '1 armor · 4% dodge']);
    expect(getItem('sword:3:epic')).toMatchObject({ dodge: 0 });
  });

  it('orders items by tier, then rarity', () => {
    const cmp = (a: string, b: string) => Math.sign(compareItems(getItem(a)!, getItem(b)!));
    expect(cmp('mail:2', 'mail:1:epic')).toBe(1);
    expect(cmp('mail:2:rare', 'mail:2')).toBe(1);
    expect(cmp('mail:2:rare', 'mail:2:epic')).toBe(-1);
    expect(cmp('sword:2:rare', 'maul:2:rare')).toBe(0);
  });

  it('values items by tier and rarity', () => {
    const v = (id: string) => itemValue(getItem(id)!);
    const big: Balance = withGear(DEFAULT_BALANCE, { valueBase: 2 });
    const vb = (id: string) => itemValue(getItem(id)!, big);
    expect(vb('boots:1')).toBe(8); // 2 × floor 1's 4 gold
    expect(vb('boots:1:rare')).toBe(24);
    expect(vb('boots:1:epic')).toBe(64);
    expect(vb('boots:2')).toBe(Math.round(8 * 1.2 ** 4)); // tier 2 starts on floor 5
    expect(v('boots:1')).toBeGreaterThanOrEqual(1);
    expect(v('boots:9')).toBeGreaterThan(v('boots:1'));
  });
});

describe('loot tables', () => {
  const table: LootTable = { chance: 1, kinds: { sword: 1, boots: 3 }, rare: 0.2, epic: 0.05 };

  it('picks the kind by weight and the rarity by its odds, in the floor tier', () => {
    expect(lootItem(table, 1, 0, 0.9)).toBe('sword:1');
    expect(lootItem(table, 1, 0.24, 0.9)).toBe('sword:1');
    expect(lootItem(table, 1, 0.26, 0.9)).toBe('boots:1');
    expect(lootItem(table, 1, 0.999, 0.9)).toBe('boots:1');
    expect(lootItem(table, 5, 0.5, 0.04)).toBe('boots:2:epic');
    expect(lootItem(table, 13, 0.5, 0.2)).toBe('boots:4:rare');
    expect(lootItem(table, 13, 0.5, 0.25)).toBe('boots:4');
  });

  it('an empty kind list means every kind evenly', () => {
    const any: LootTable = { chance: 1, kinds: {}, rare: 0, epic: 0 };
    expect([0, 0.25, 0.45, 0.65, 0.85].map((x) => lootItem(any, 1, x, 0.5))).toEqual(['sword:1', 'maul:1', 'helm:1', 'mail:1', 'boots:1']);
  });

  it('each enemy type has its own table; a type without one gets the plain drop chance', () => {
    expect(lootTable('rat').chance).toBeLessThan(lootTable('goblin').chance);
    expect(lootTable('goblin').chance).toBeLessThan(lootTable('ogre').chance);
    expect(lootTable('grunt', DUNGEON)).toEqual({ chance: 0.3, kinds: {}, rare: 0, epic: 0 });
  });

  /** Many kills of one enemy type on floor 1, forgetting what was found so nothing is sold. */
  function farm(type: string, kills: number) {
    const b: Balance = {
      ...NO_CHESTS,
      enemyTypes: { [type]: { name: type, hp: 1, attack: 1, gold: 1, swing: 1 } },
      biomes: [{ id: 'test', name: 'Test', roster: [[type]] }],
    };
    let s = initialState(b, 11);
    const found: string[] = [];
    for (let i = 0; i < kills; i++) {
      const r = applySteps({ ...s, floor: 1, distance: 0, nextEnemy: 0, equipment: noEquipment(), bag: [] }, 51, b);
      found.push(...r.report.itemsFound);
      s = r.state;
    }
    const rare = found.filter((id) => getItem(id)!.rarity !== 'common').length;
    return { rate: found.length / kills, rareShare: rare / found.length, kinds: new Set(found.map((id) => getItem(id)!.kind)) };
  }

  it('Rats never drop a Maul and Ogres never a Sword', () => {
    expect(farm('rat', 600).kinds.has('maul')).toBe(false);
    expect(farm('ogre', 300).kinds.has('sword')).toBe(false);
  });

  it('Ogres drop more often, and rarer, than Rats', () => {
    const rat = farm('rat', 1500);
    const ogre = farm('ogre', 1500);
    expect(rat.rate).toBeGreaterThan(0.16);
    expect(rat.rate).toBeLessThan(0.24);
    expect(ogre.rate).toBeGreaterThan(0.7);
    expect(ogre.rareShare).toBeGreaterThan(rat.rareShare);
  });
});

describe('auto-equip by rarity', () => {
  it('a rarer item of the same tier goes on; a less rare one goes to the bag', () => {
    const s = { ...initialState(), equipment: { ...noEquipment(), body: 'mail:4' } };
    expect(takeItem(s, 'mail:4:rare')).toMatchObject({ equipment: { body: 'mail:4:rare' }, bag: ['mail:4'] });
    const rare = { ...initialState(), equipment: { ...noEquipment(), body: 'mail:4:rare' } };
    expect(takeItem(rare, 'mail:4')).toMatchObject({ equipment: { body: 'mail:4:rare' }, bag: ['mail:4'] });
    // Stats decide, not tier: Epic Bronze Mail (armor 1, 4% dodge) beats Rare Iron Mail (armor 1, 2% dodge).
    expect(getItem('mail:3:epic')!.armor).toBe(getItem('mail:4:rare')!.armor);
    expect(takeItem(rare, 'mail:3:epic')).toMatchObject({ equipment: { body: 'mail:3:epic' }, bag: ['mail:4:rare'] });
    expect(takeItem(rare, 'mail:3')).toMatchObject({ equipment: { body: 'mail:4:rare' }, bag: ['mail:3'] });
  });
});

describe('selling', () => {
  it('sells a duplicate: same kind, tier and rarity', () => {
    const s = { ...initialState(), gold: 10, equipment: { ...noEquipment(), feet: 'boots:1' } };
    const dup = gainItem(s, 'boots:1');
    const value = itemValue(getItem('boots:1')!);
    expect(dup).toMatchObject({ kept: false, sold: 1, gold: value });
    expect(dup.state).toMatchObject({ gold: 10 + value, equipment: { feet: 'boots:1' }, bag: [] });
    const rarer = gainItem(s, 'boots:1:rare');
    expect(rarer).toMatchObject({ kept: true, sold: 0, gold: 0 });
    expect(rarer.state.equipment.feet).toBe('boots:1:rare');
  });

  const full = (bag: string[]): GameState => ({
    ...initialState(),
    equipment: { weapon: 'sword:9', head: 'helm:9', body: 'mail:9', feet: 'boots:9' },
    bag,
  });
  const filler = (n: number) => Array.from({ length: n }, (_, i) => `sword:${i + 3}`);

  it('a full bag sells its weakest item to make room', () => {
    const s = full(['helm:2', ...filler(28), 'helm:1']);
    expect(s.bag).toHaveLength(30);
    const g = gainItem(s, 'sword:2');
    expect(g).toMatchObject({ kept: true, sold: 1, gold: itemValue(getItem('helm:1')!) });
    expect(g.state.bag).toHaveLength(30);
    expect(g.state.bag).not.toContain('helm:1');
    expect(g.state.bag.at(-1)).toBe('sword:2');
  });

  it('sells the oldest of equally weak items, and the new one if it is the weakest', () => {
    const s = full(['helm:2', ...filler(28), 'mail:2']);
    expect(gainItem(s, 'sword:31').state.bag[0]).toBe('sword:3'); // helm:2, the older of the tier-2 pair, went
    const weakest = gainItem(s, 'boots:1');
    expect(weakest).toMatchObject({ kept: false, sold: 1, gold: itemValue(getItem('boots:1')!) });
    expect(weakest.state.bag).toEqual(s.bag);
  });

  it('counts sales on the walk report', () => {
    const b = withGear(NO_CHESTS, { dropChance: 1, loot: {} });
    const s = { ...initialState(b), equipment: { weapon: 'sword:1', head: 'helm:1', body: 'mail:1', feet: 'boots:1' }, bag: ['maul:1'] };
    const { report, state } = applySteps(s, 100, b);
    const value = itemValue(getItem('sword:1')!); // every Wooden item is worth the same
    expect(report).toMatchObject({ enemiesDefeated: 1, itemsFound: [], itemsSold: 1, saleGold: value, goldEarned: value + 4 });
    expect(state.gold).toBe(value + 4);
  });
});

describe('chests', () => {
  it('starting a floor rolls a chest: by the stairs, a blackout and prestige', () => {
    const s = initialState(CHESTS);
    expect(s.chest).toBe(false); // a new game starts without one
    expect(applySteps(s, 101, NO_CHESTS).state.chest).toBe(false);
    expect(applySteps(s, 101, CHESTS).state).toMatchObject({ floor: 2, chest: true });
    expect(blackout(s, CHESTS).chest).toBe(true);
    expect(prestige({ ...s, deepestFloor: 10 }, CHESTS).chest).toBe(true);
  });

  it('stops the hero at the chest and spends one step opening it', () => {
    const s = { ...initialState(CHESTS), chest: true };
    expect(chestPosition(1, CHESTS)).toBe(45);
    const at = applySteps(s, 45, CHESTS);
    expect(at.state).toMatchObject({ distance: 45, chest: true });
    expect(at.report.chestsOpened).toBe(0);
    const opened = applySteps(at.state, 1, CHESTS);
    const gold = Math.round(CHESTS.gear.chestGold * floorEnemyGold(1, CHESTS));
    expect(opened.state).toMatchObject({ distance: 45, chest: false });
    expect(opened.report).toMatchObject({ chestsOpened: 1, goldEarned: gold });
    expect(opened.report.itemsFound).toHaveLength(1);
    expect(opened.state.gold).toBe(gold);
    const after = applySteps(opened.state, 1, CHESTS).state;
    expect(after.distance).toBe(46);
  });

  it('opens a chest between walks: 10 steps there, 1 to open, then on', () => {
    const s = { ...initialState(CHESTS), chest: true, distance: 35 };
    const r = applySteps(s, 12, CHESTS);
    expect(r.report.chestsOpened).toBe(1);
    expect(r.state.distance).toBe(46);
  });

  it('a chest behind the hero or opened is not met again on the floor', () => {
    const past = { ...initialState(CHESTS), chest: true, distance: 50, nextEnemy: 1 };
    expect(applySteps(past, 10, CHESTS).report.chestsOpened).toBe(0);
  });

  it('an enemy before the chest is fought first', () => {
    const b: Balance = { ...CHESTS, enemyPositions: [0.3, 0.6], biomes: [{ id: 'test', name: 'Test', roster: [['grunt', 'grunt']] }] };
    const r = applyStepsWithTimeline({ ...initialState(b), chest: true }, 50, b);
    expect(r.timeline.segments.map((seg) => seg.kind)).toEqual(['walk', 'fight', 'walk', 'chest', 'equip', 'walk']);
    expect(r.timeline.segments[2]).toMatchObject({ kind: 'walk', enemyAhead: 'chest', stepsLeft: 0 });
  });

  it('re-walking a floor after a blackout can find a new chest', () => {
    const b = withGear(DUNGEON, { chestChance: 0.5, dropChance: 0 });
    let s = initialState(b, 4);
    const seen = new Set<boolean>();
    for (let i = 0; i < 20; i++) {
      s = blackout(s, b);
      seen.add(s.chest);
    }
    expect(seen).toEqual(new Set([true, false]));
  });

  it('a chest item can be a duplicate, sold at once', () => {
    const only: Balance = withGear(CHESTS, { chestLoot: { chance: 1, kinds: { boots: 1 }, rare: 0, epic: 0 } });
    const s = { ...initialState(only), chest: true, distance: 45, equipment: { ...noEquipment(), feet: 'boots:1' } };
    const r = applySteps(s, 1, only);
    expect(r.report).toMatchObject({ chestsOpened: 1, itemsFound: [], itemsSold: 1, saleGold: itemValue(getItem('boots:1')!) });
  });

  it('records gear going on from a chest in the timeline, with everything worn after it', () => {
    const only: Balance = withGear(CHESTS, { chestLoot: { chance: 1, kinds: { sword: 1 }, rare: 0, epic: 0 } });
    const s = { ...initialState(only), chest: true, distance: 45 };
    const r = applyStepsWithTimeline(s, 1, only);
    expect(r.timeline.segments.at(-1)).toEqual({ kind: 'equip', item: 'sword:1', equipment: { ...noEquipment(), weapon: 'sword:1' } });
  });

  it('records no gear change when the item goes to the bag or is sold', () => {
    const only: Balance = withGear(CHESTS, { chestLoot: { chance: 1, kinds: { sword: 1 }, rare: 0, epic: 0 } });
    const off = { ...initialState(only), chest: true, distance: 45, settings: { ...initialState(only).settings, autoEquip: false } };
    const bagged = applyStepsWithTimeline(off, 1, only);
    expect(bagged.state.bag).toEqual(['sword:1']);
    expect(bagged.timeline.segments.some((seg) => seg.kind === 'equip')).toBe(false);
    const dup = { ...initialState(only), chest: true, distance: 45, equipment: { ...noEquipment(), weapon: 'sword:1' } };
    const sold = applyStepsWithTimeline(dup, 1, only);
    expect(sold.report.itemsSold).toBe(1);
    expect(sold.timeline.segments.some((seg) => seg.kind === 'equip')).toBe(false);
  });

  it('resolves in bulk exactly as step by step, chests and drops included', () => {
    const b = withGear({ ...DEFAULT_BALANCE }, { chestChance: 0.6 });
    const s = initialState(b, 21);
    expect(applySteps(s, 9000, b).state).toEqual(stepByStep(s, 9000, b));
  });

  it('shows the chest in the timeline', () => {
    const s = { ...initialState(CHESTS), chest: true, distance: 40 };
    const r = applyStepsWithTimeline(s, 7, CHESTS);
    expect(r.timeline.segments).toEqual([
      { kind: 'walk', floor: 1, steps: 5, enemyAhead: 'chest', stepsLeft: 0 },
      { kind: 'chest', floor: 1, gold: Math.round(CHESTS.gear.chestGold * floorEnemyGold(1, CHESTS)) },
      { kind: 'equip', item: r.state.equipment.body, equipment: r.state.equipment },
      { kind: 'walk', floor: 1, steps: 1, enemyAhead: 'grunt', stepsLeft: 4 },
    ]);
  });
});

describe('the card and the save', () => {
  it('names rarer items and counts chests and sales', () => {
    expect(foundLine(['boots:1:rare', 'maul:2:epic'])).toBe('Found Rare Wooden Boots, Epic Copper Maul');
    expect(soldLine(0, 0)).toBeNull();
    expect(soldLine(1, 3)).toBe('Sold 1 item for 3 gold');
    expect(soldLine(3, 1200)).toBe(`Sold 3 items for ${(1200).toLocaleString()} gold`);
    const walk = { steps: 1, fromFloor: 1, toFloor: 1, deepestFloor: 1, floorsCleared: 0, enemiesDefeated: 0, goldEarned: 0, blackouts: 0, itemsFound: [], componentsGained: {}, setsCompleted: [], logbookWritten: [], homestonesEarned: 0 };
    expect(mergeReports({ ...walk, chestsOpened: 1, itemsSold: 2, saleGold: 5 }, { ...walk, chestsOpened: 2, itemsSold: 1, saleGold: 4 })).toMatchObject({
      chestsOpened: 3,
      itemsSold: 3,
      saleGold: 9,
    });
  });

  it('saves the chest, rarer items and the loot on the card', () => {
    const s: GameState = {
      ...initialState(),
      chest: true,
      equipment: { ...noEquipment(), weapon: 'maul:2:epic' },
      bag: ['boots:1:rare'],
    };
    expect(deserialize(serialize(s))).toEqual(s);
  });

  it('loads a version 8 save: Common items, no chest, no chests or sales on the card', () => {
    const { chest: _c, ...rest } = {
      ...initialState(),
      equipment: { ...noEquipment(), weapon: 'maul:4' },
      bag: ['boots:1'],
    };
    const card = { steps: 10, fromFloor: 1, toFloor: 1, deepestFloor: 1, floorsCleared: 0, enemiesDefeated: 0, goldEarned: 0, blackouts: 0, itemsFound: ['boots:1'], since: '2026-12-13T08:00:00.000Z' };
    const s = deserialize(JSON.stringify({ ...rest, walkReport: card, version: 8 }));
    expect(s).toMatchObject({ version: 15, chest: false, equipment: { weapon: 'maul:4' }, bag: ['boots:1'] });
    expect(getItem(s.equipment.weapon!)?.rarity).toBe('common');
    expect(s.walkReport).toMatchObject({ chestsOpened: 0, itemsSold: 0, saleGold: 0, itemsFound: ['boots:1'] });
  });

  it('rejects a version 9 save without the chest flag', () => {
    const { chest: _c, ...rest } = initialState();
    expect(deserialize(JSON.stringify({ ...rest, gold: 99 })).gold).toBe(0);
  });
});
