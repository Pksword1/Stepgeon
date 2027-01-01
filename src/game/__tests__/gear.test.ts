import { DEFAULT_BALANCE, heroAttack, type Balance } from '../balance';
import { applySteps, blackout } from '../delve';
import { describeItem, floorPool, itemValue, floorTier, foundLine, gearStats, getItem, noEquipment, setAutoEquip, takeItem, wearItem, type Equipment } from '../gear';
import { prestige } from '../prestige';
import { mergeReports } from '../report';
import { deserialize, initialState, serialize } from '../state';
import type { GameState } from '../types';

/** Floors of 100 with one weak enemy at the halfway mark, no chests; the game's own items, and the plain drop chance (no loot table). */
const DUNGEON: Balance = {
  ...DEFAULT_BALANCE,
  gear: { ...DEFAULT_BALANCE.gear, chestChance: 0 },
  heroHp: 1000,
  floorBaseLength: 100,
  floorLengthGrowth: 1,
  enemyPositions: [0.5],
  enemyBaseHp: 5,
  enemyHpGrowth: 1,
  enemyBaseAttack: 1,
  enemyAttackGrowth: 1,
  deepGrowth: 1,
  enemyTypes: { grunt: { name: 'Grunt', hp: 1, attack: 1, gold: 1, swing: 1 } },
  biomes: [{ id: 'test', name: 'Test', roster: [['grunt']] }],
};

/** One enemy at the halfway mark that the test sets up: HP, hit, swing, dodge and crit. No drops. */
function arena(enemy: { hp: number; hit: number; swing?: number; dodge?: number; crit?: number }): Balance {
  return {
    ...DUNGEON,
    gear: { ...DEFAULT_BALANCE.gear, dropChance: 0, loot: {}, chestChance: 0 },
    enemyBaseHp: enemy.hp,
    enemyBaseAttack: enemy.hit,
    enemyTypes: {
      foe: { name: 'Foe', hp: 1, attack: 1, gold: 1, swing: enemy.swing ?? 1, dodge: enemy.dodge, crit: enemy.crit },
    },
    biomes: [{ id: 'test', name: 'Test', roster: [['foe']] }],
  };
}

/** The hero standing at the enemy, wearing `equipment`, fight not started. */
const facing = (b: Balance, equipment: Partial<Equipment> = {}, seed = 1): GameState => ({
  ...applySteps(initialState(b, seed), 50, b).state,
  equipment: { ...noEquipment(), ...equipment },
});

function stepByStep(state: GameState, steps: number, b: Balance): GameState {
  let s = state;
  for (let i = 0; i < steps; i++) s = applySteps(s, 1, b).state;
  return s;
}

describe('items', () => {
  const show = (id: string) => {
    const item = getItem(id);
    return item && `${item.name}: ${describeItem(item)}`;
  };

  it('has five kinds per tier with fixed stats', () => {
    expect(floorPool(1).map(show)).toEqual([
      'Wooden Sword: +1 Attack · every step · 5% crit',
      'Wooden Maul: +12 Attack · every 3rd step · 15% crit',
      'Wooden Helm: 3% crit',
      'Wooden Mail: 1 armor',
      'Wooden Boots: 5% dodge',
    ]);
    expect(show('maul:4')).toBe('Iron Maul: +47 Attack · every 3rd step · 15% crit');
    expect(getItem('maul:4')).toEqual(getItem('maul:4'));
  });

  it('grows dodge and crit a point per tier', () => {
    expect(getItem('boots:2')?.dodge).toBe(0.06);
    expect(getItem('helm:2')?.crit).toBe(0.04);
  });

  it('counts past the last material', () => {
    expect(getItem('sword:11')?.name).toBe('Dragon +1 Sword');
    expect(getItem('mail:12')?.name).toBe('Dragon +2 Mail');
  });

  it('rejects unknown kinds and bad tiers', () => {
    for (const id of ['axe:1', 'sword:0', 'sword:-1', 'sword', 'Sword:1', 'toString:1', 'sword:1.5']) expect(getItem(id)).toBeNull();
  });

  it('drops the tier of the floor: four floors per tier', () => {
    expect([1, 4, 5, 8, 13].map((f) => floorTier(f))).toEqual([1, 1, 2, 2, 4]);
    expect(floorPool(13)).toEqual(['sword:4', 'maul:4', 'helm:4', 'mail:4', 'boots:4']);
  });
});

describe('gear stats', () => {
  it('starts bare-handed: no gear stats, swinging every step', () => {
    expect(gearStats(noEquipment())).toEqual({ attack: 0, swing: 1, armor: 0, dodge: 0, crit: 0, speed: 1 });
  });

  it('adds up the worn items', () => {
    // Three materials: no set bonus, just the sum.
    const [helm, mail, boots] = ['helm:4', 'mail:5', 'boots:6'].map((id) => getItem(id)!);
    expect(gearStats({ weapon: null, head: 'helm:4', body: 'mail:5', feet: 'boots:6' })).toEqual({
      attack: 0,
      swing: 1,
      armor: helm.armor + mail.armor + boots.armor,
      dodge: boots.dodge,
      crit: helm.crit,
      speed: 1,
    });
    expect(gearStats({ ...noEquipment(), weapon: 'maul:2' })).toMatchObject({ attack: 19, swing: 3, crit: 0.15 });
  });

  it('caps dodge and crit', () => {
    const k = DEFAULT_BALANCE.gear.kinds;
    const b: Balance = {
      ...DEFAULT_BALANCE,
      gear: { ...DEFAULT_BALANCE.gear, kinds: { ...k, boots: { ...k.boots, dodge: 0.9 }, helm: { ...k.helm, crit: 0.9 } } },
    };
    expect(gearStats({ ...noEquipment(), feet: 'boots:1', head: 'helm:1' }, b)).toMatchObject({ dodge: 0.4, crit: 0.5 });
  });

  it('ignores an item in the wrong slot', () => {
    expect(gearStats({ ...noEquipment(), head: 'sword:3' }).attack).toBe(0);
  });

  it('adds weapon damage to base Attack before upgrades multiply it', () => {
    const levels = { attack: 2, hp: 0, speed: 0 };
    const perm = { might: 0, vigor: 0, stride: 0, greed: 0, legacy: 0, headStart: 0 };
    expect(heroAttack(levels, perm, DEFAULT_BALANCE, 10)).toBe(20); // (5 + 10) × 1.15² = 19.8
  });
});

describe('drops', () => {
  /** Every kill drops (when the pool has anything left). */
  const LUCKY: Balance = { ...DUNGEON, gear: { ...DUNGEON.gear, dropChance: 1 } };

  it('a beaten enemy drops an item of its floor tier, which goes on', () => {
    const { state, report } = applySteps(initialState(LUCKY), 60, LUCKY);
    expect(report.enemiesDefeated).toBe(1);
    expect(report.itemsFound).toHaveLength(1);
    const item = getItem(report.itemsFound[0]);
    expect(item?.tier).toBe(1);
    expect(state.equipment[item!.slot]).toBe(item!.id);
  });

  it('sells a duplicate for its value instead of keeping it', () => {
    const owned = { ...initialState(LUCKY), bag: floorPool(1) };
    const again = applySteps(owned, 300, LUCKY); // a kill on each of floors 1 to 3, all Common Wooden
    expect(again.report.enemiesDefeated).toBe(3);
    expect(again.report.itemsFound).toEqual([]);
    expect(again.report.itemsSold).toBe(3);
    expect(again.state.bag).toEqual(floorPool(1));
    const value = itemValue(getItem('boots:1')!);
    expect(again.report.saleGold).toBe(3 * value);
    expect(again.report.goldEarned).toBe(3 * value + 4 + 5 + 6); // sales plus the Grunts of floors 1 to 3
    expect(again.state.gold).toBe(again.report.goldEarned);
  });

  it('drops better tiers deeper down', () => {
    const deep = { ...initialState(LUCKY), floor: 13, deepestFloor: 13 };
    const { report } = applySteps(deep, 60, LUCKY);
    expect(getItem(report.itemsFound[0])?.name).toMatch(/^Iron /);
  });

  it('roughly matches the drop chance over many kills', () => {
    const b: Balance = { ...DUNGEON, heroAttack: 1000 };
    let s = initialState(b, 3);
    let kills = 0;
    let found = 0;
    for (let i = 0; i < 1000; i++) {
      // One floor at a time (one kill each), forgetting what was found so the pool stays open.
      const r = applySteps({ ...s, equipment: noEquipment(), bag: [] }, 101, b);
      kills += r.report.enemiesDefeated;
      found += r.report.itemsFound.length;
      s = r.state;
    }
    expect(kills).toBe(1000);
    expect(found / kills).toBeGreaterThan(0.26);
    expect(found / kills).toBeLessThan(0.34);
  });

  it('a higher tier goes on and the worn one goes to the bag', () => {
    const s = { ...initialState(), equipment: { ...noEquipment(), weapon: 'sword:1' } };
    const next = takeItem(s, 'maul:2');
    expect(next.equipment.weapon).toBe('maul:2');
    expect(next.bag).toEqual(['sword:1']);
  });

  it('a weapon of the same or a lower tier goes to the bag', () => {
    const s = { ...initialState(), equipment: { ...noEquipment(), weapon: 'sword:2' } };
    expect(takeItem(s, 'maul:2')).toMatchObject({ equipment: { weapon: 'sword:2' }, bag: ['maul:2'] });
    expect(takeItem(s, 'maul:1')).toMatchObject({ equipment: { weapon: 'sword:2' }, bag: ['maul:1'] });
  });

  it('an empty slot takes any item', () => {
    expect(takeItem(initialState(), 'boots:1').equipment.feet).toBe('boots:1');
  });

  it('with auto-equip off, every drop goes to the bag', () => {
    const s = setAutoEquip({ ...initialState(), equipment: { ...noEquipment(), weapon: 'sword:1' } }, false);
    expect(takeItem(s, 'maul:2')).toMatchObject({ equipment: { weapon: 'sword:1', feet: null }, bag: ['maul:2'] });
    expect(takeItem(s, 'boots:1')).toMatchObject({ equipment: { feet: null }, bag: ['boots:1'] });
  });

  it('keeps the auto-equip setting through blackout, prestige and a save', () => {
    const off = setAutoEquip({ ...initialState(), deepestFloor: 12 }, false);
    expect(blackout(off).settings.autoEquip).toBe(false);
    expect(prestige(off).settings.autoEquip).toBe(false);
    expect(deserialize(serialize(off)).settings).toEqual({ autoEquip: false });
    expect(setAutoEquip(off, true).settings.autoEquip).toBe(true);
  });

  it('fights with an item from the moment it goes on', () => {
    // Only a Maul can drop: floor 1's enemy drops it, and floor 2's enemy (12 HP) falls to one 17-damage swing on tick 3.
    const k = DEFAULT_BALANCE.gear.kinds;
    const b: Balance = { ...LUCKY, enemyBaseHp: 12, gear: { ...LUCKY.gear, kinds: { maul: k.maul } } };
    const onFloor2 = applySteps(initialState(b), 100 + 6, b).state; // 50 walk + 6 fight ticks (3 swings of 5) + 50 walk
    expect(onFloor2.equipment.weapon).toBe('maul:1');
    const fight = applySteps({ ...onFloor2, distance: 50, nextEnemy: 0, enemyHp: 12, fightTicks: 0, floor: 2 }, 3, b);
    expect(fight.report.enemiesDefeated).toBe(1);
  });

  it('keeps gear through a blackout and clears it on prestige', () => {
    const run = { ...initialState(), deepestFloor: 12, equipment: { ...noEquipment(), weapon: 'maul:2', feet: 'boots:1' }, bag: ['sword:1'] };
    expect(blackout(run)).toMatchObject({ equipment: run.equipment, bag: run.bag });
    const after = prestige(run);
    expect(after.equipment).toEqual(noEquipment());
    expect(after.bag).toEqual([]);
  });
});

describe('wearing gear', () => {
  it('swaps a bag item with the worn one', () => {
    const s = { ...initialState(), equipment: { ...noEquipment(), weapon: 'maul:2' }, bag: ['sword:1'] };
    const next = wearItem(s, 'sword:1');
    expect(next.equipment.weapon).toBe('sword:1');
    expect(next.bag).toEqual(['maul:2']);
    expect(gearStats(next.equipment).swing).toBe(1);
  });

  it('fills an empty slot from the bag', () => {
    const s = { ...initialState(), bag: ['boots:1', 'sword:1'] };
    const next = wearItem(s, 'boots:1');
    expect(next.equipment.feet).toBe('boots:1');
    expect(next.bag).toEqual(['sword:1']);
  });

  it('ignores an item that is not in the bag', () => {
    const s = { ...initialState(), bag: ['sword:1'] };
    expect(wearItem(s, 'maul:1')).toBe(s);
  });
});

describe('combat stats', () => {
  it('armor blocks a weak hit completely: no minimum hit', () => {
    const b = arena({ hp: 1000, hit: 3 });
    const s = facing(b, { feet: 'boots:4', head: 'helm:4', body: 'mail:3' }); // 3 armor, 8% dodge, 6% crit
    const { state } = applySteps(s, 20, b);
    expect(state.hp).toBe(1000);
  });

  it('armor takes a flat amount off each hit, after a crit doubles it', () => {
    const b = arena({ hp: 1000, hit: 10, crit: 1 });
    const s = facing(b, { body: 'mail:6' }); // Silver Mail, 5 armor
    const armor = gearStats(s.equipment).armor;
    expect(applySteps(s, 1, b).state.hp).toBe(1000 - (20 - armor));
  });

  it('a dodged swing does no damage', () => {
    const b = arena({ hp: 1000, hit: 10 });
    const k = b.gear.kinds;
    const always: Balance = { ...b, gear: { ...b.gear, dodgeCap: 1, kinds: { ...k, boots: { ...k.boots, dodge: 1 } } } };
    const s = facing(always, { feet: 'boots:1' });
    expect(applySteps(s, 10, always).state.hp).toBe(1000);
  });

  it('an enemy that always dodges takes no damage', () => {
    const b = arena({ hp: 50, hit: 1, dodge: 1 });
    expect(applySteps(facing(b), 10, b).state.enemyHp).toBe(50);
  });

  it('a crit doubles the hero’s swing', () => {
    const b = arena({ hp: 100, hit: 1 });
    const k = b.gear.kinds;
    const sure: Balance = { ...b, gear: { ...b.gear, critCap: 1, kinds: { ...k, sword: { ...k.sword, attack: 1, crit: 1 } } } };
    const s = facing(sure, { weapon: 'sword:1' });
    expect(applySteps(s, 1, sure).state.enemyHp).toBe(100 - 12); // (5 + 1) × 2
  });

  it('a heavy weapon swings only every 3rd tick', () => {
    const b = arena({ hp: 1000, hit: 1 });
    const k = b.gear.kinds;
    const steady: Balance = { ...b, gear: { ...b.gear, kinds: { ...k, maul: { ...k.maul, attack: 10, crit: 0 } } } };
    const s = facing(steady, { weapon: 'maul:1' });
    expect(applySteps(s, 2, steady).state.enemyHp).toBe(1000);
    expect(applySteps(s, 3, steady).state.enemyHp).toBe(1000 - 15);
    expect(applySteps(s, 6, steady).state.enemyHp).toBe(1000 - 30);
  });

  it('matches resolving steps one at a time with dodge, crit and drops', () => {
    const b: Balance = {
      ...DEFAULT_BALANCE,
      heroHp: 200,
      enemyTypes: {
        rat: { name: 'Rat', hp: 0.6, attack: 0.5, gold: 0.6, swing: 1, dodge: 0.3, crit: 0.2 },
        goblin: { name: 'Goblin', hp: 1, attack: 2, gold: 1, swing: 2, dodge: 0.1, crit: 0.3 },
        ogre: { name: 'Ogre', hp: 2.2, attack: 5, gold: 2.5, swing: 4, dodge: 0.2, crit: 0.1 },
      },
    };
    for (const seed of [1, 7, 42]) {
      for (const steps of [1, 271, 900, 4000]) {
        const start = { ...initialState(b, seed), upgrades: { attack: 3, hp: 2, speed: 0 } }; // whole-unit steps keep distances exact
        expect(applySteps(start, steps, b).state).toEqual(stepByStep(start, steps, b));
      }
    }
  });

  it('plays a fight split across a save exactly as one, rolls included', () => {
    const b = arena({ hp: 300, hit: 20, swing: 2, dodge: 0.3, crit: 0.3 });
    const s = facing(b, { weapon: 'maul:2', feet: 'boots:2' }, 99);
    const split = applySteps(deserialize(serialize(applySteps(s, 7, b).state)), 9, b).state;
    expect(split).toEqual(applySteps(s, 16, b).state);
  });
});

describe('the card and the save', () => {
  it('adds up the items found across walks', () => {
    const walk = { steps: 1, fromFloor: 1, toFloor: 1, deepestFloor: 1, floorsCleared: 0, enemiesDefeated: 0, goldEarned: 0, blackouts: 0, chestsOpened: 0, itemsSold: 0, saleGold: 0, componentsGained: {}, setsCompleted: [], logbookWritten: [], homestonesEarned: 0 };
    expect(mergeReports({ ...walk, itemsFound: ['boots:1'] }, { ...walk, itemsFound: ['helm:1'] }).itemsFound).toEqual([
      'boots:1',
      'helm:1',
    ]);
  });

  it('names the first three items found, then counts the rest', () => {
    expect(foundLine([])).toBeNull();
    expect(foundLine(['boots:1', 'helm:1'])).toBe('Found Wooden Boots, Wooden Helm');
    expect(foundLine(floorPool(1))).toBe('Found Wooden Sword, Wooden Maul, Wooden Helm +2 more');
  });

  it('migrates a version 5 save: no gear, empty bag, no items on the card', () => {
    const { equipment: _e, bag: _b, ...rest } = { ...initialState(), floor: 8, deepestFloor: 8 };
    const card = { steps: 10, fromFloor: 8, toFloor: 8, deepestFloor: 8, floorsCleared: 0, enemiesDefeated: 0, goldEarned: 0, blackouts: 0, since: '2026-12-13T08:00:00.000Z' };
    const s = deserialize(JSON.stringify({ ...rest, walkReport: card, version: 5 }));
    expect(s).toMatchObject({ version: 15, floor: 8, equipment: noEquipment(), bag: [] });
    expect(s.walkReport?.itemsFound).toEqual([]);
  });

  it('migrates a version 6 save: gear kept, auto-equip on', () => {
    const { settings: _s, ...rest } = { ...initialState(), equipment: { ...noEquipment(), weapon: 'maul:1' }, bag: ['sword:1'] };
    const s = deserialize(JSON.stringify({ ...rest, version: 6 }));
    expect(s).toMatchObject({ version: 15, equipment: { weapon: 'maul:1' }, bag: ['sword:1'], settings: { autoEquip: true } });
  });

  it('treats a current-version save without settings as corrupt', () => {
    const { settings: _s, ...rest } = { ...initialState(), gold: 77 };
    expect(deserialize(JSON.stringify(rest)).gold).toBe(0);
  });

  it('treats an item in the wrong slot as a corrupt save', () => {
    const bad = { ...initialState(), gold: 77, equipment: { ...noEquipment(), head: 'sword:1' } };
    expect(deserialize(serialize(bad)).gold).toBe(0);
    const badBag = { ...initialState(), gold: 77, bag: ['axe:1'] };
    expect(deserialize(serialize(badBag)).gold).toBe(0);
    const good = { ...initialState(), gold: 77, equipment: { ...noEquipment(), head: 'helm:3' }, bag: ['maul:1'] };
    expect(deserialize(serialize(good))).toEqual(good);
  });
});
