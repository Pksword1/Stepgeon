import { DEFAULT_BALANCE, permanentCost } from '../balance';
import { blackout } from '../delve';
import { noEquipment } from '../gear';
import { buyPermanent, canBuyPermanent, headStartKit, headStartMaxed, headStartNames, prestige } from '../prestige';
import { deserialize, initialState, serialize } from '../state';
import type { GameState } from '../types';

const withHeadStart = (level: number, points = 0, over: Partial<GameState> = {}): GameState => {
  const s = initialState();
  return { ...s, ...over, prestige: { ...s.prestige, points, upgrades: { ...s.prestige.upgrades, headStart: level } } };
};

const wooden = { weapon: 'sword:1', head: 'helm:1', body: 'mail:1', feet: 'boots:1' };

describe('Head Start', () => {
  it('costs 2, 4 and 8 points, then is maxed', () => {
    expect([0, 1, 2].map((l) => permanentCost('headStart', l))).toEqual([2, 4, 8]);
    expect(permanentCost('headStart', 3)).toBe(Infinity);
    expect(headStartMaxed(withHeadStart(2))).toBe(false);
    expect(headStartMaxed(withHeadStart(3))).toBe(true);
    expect(canBuyPermanent(withHeadStart(3, 50), 'headStart')).toBe(false);
    expect(buyPermanent(withHeadStart(3, 50), 'headStart').prestige.points).toBe(50);
  });

  it('needs enough points', () => {
    const s = withHeadStart(1, 3);
    expect(buyPermanent(s, 'headStart')).toBe(s);
  });

  it('adds up its levels into one kit', () => {
    expect(headStartKit(0)).toEqual({ equipment: noEquipment(), components: { hide: 0, scrap: 0, tusk: 0 } });
    expect(headStartKit(1).equipment).toEqual({ ...noEquipment(), weapon: 'sword:1' });
    expect(headStartKit(2)).toEqual({ equipment: wooden, components: { hide: 0, scrap: 0, tusk: 0 } });
    expect(headStartKit(3)).toEqual({ equipment: wooden, components: { hide: 14, scrap: 12, tusk: 4 } });
  });

  it('names the kit and the next level', () => {
    expect(headStartNames(0)).toEqual({ kit: '', next: 'Wooden Sword' });
    expect(headStartNames(2)).toEqual({ kit: 'Wooden Sword, Wooden armor set', next: 'component pouch' });
    expect(headStartNames(3).next).toBeNull();
  });

  it('level 1 puts a Wooden Sword on a bare hero at once', () => {
    const next = buyPermanent(withHeadStart(0, 3), 'headStart');
    expect(next.prestige.points).toBe(1);
    expect(next.prestige.upgrades.headStart).toBe(1);
    expect(next.equipment.weapon).toBe('sword:1');
    expect(next.hp).toBe(100);
  });

  it('pays out through the usual rules: a better worn piece stays on', () => {
    const s = withHeadStart(1, 4, { equipment: { ...noEquipment(), weapon: 'sword:1', body: 'mail:2' } });
    const next = buyPermanent(s, 'headStart');
    expect(next.equipment).toEqual({ weapon: 'sword:1', head: 'helm:1', body: 'mail:2', feet: 'boots:1' });
    expect(next.bag).toEqual(['mail:1']);
  });

  it('sells a kit item the hero already owns', () => {
    const s = withHeadStart(0, 2, { equipment: { ...noEquipment(), weapon: 'sword:1' }, gold: 0 });
    const next = buyPermanent(s, 'headStart');
    expect(next.bag).toEqual([]);
    expect(next.gold).toBeGreaterThan(0);
  });

  it('sends the kit to the bag when auto-equip is off', () => {
    const s = withHeadStart(0, 2, { settings: { autoEquip: false } });
    const next = buyPermanent(s, 'headStart');
    expect(next.equipment.weapon).toBeNull();
    expect(next.bag).toEqual(['sword:1']);
  });

  it('level 3 adds its components to what the hero carries', () => {
    const s = withHeadStart(2, 8, { components: { hide: 0, scrap: 3, tusk: 0 } });
    expect(buyPermanent(s, 'headStart').components).toEqual({ hide: 14, scrap: 15, tusk: 4 });
  });

  it('a prestige at level 0 starts bare', () => {
    const s = withHeadStart(0, 0, { deepestFloor: 12, equipment: { ...noEquipment(), weapon: 'maul:2' }, components: { hide: 1, scrap: 14, tusk: 0 } });
    const next = prestige(s);
    expect(next.equipment).toEqual(noEquipment());
    expect(next.components).toEqual({ hide: 0, scrap: 0, tusk: 0 });
  });

  it('a prestige resets gear and components to the kit and empties the bag', () => {
    const s = withHeadStart(2, 0, {
      deepestFloor: 12,
      equipment: { ...noEquipment(), weapon: 'maul:4:epic', body: 'mail:4' },
      bag: ['boots:3'],
      components: { hide: 0, scrap: 30, tusk: 0 },
    });
    const next = prestige(s);
    expect(next.equipment).toEqual(wooden);
    expect(next.bag).toEqual([]);
    expect(next.components).toEqual({ hide: 0, scrap: 0, tusk: 0 });
    expect(prestige(withHeadStart(3, 0, { deepestFloor: 10 })).components).toEqual({ hide: 14, scrap: 12, tusk: 4 });
  });

  it('a blackout leaves gear and components alone and hands out nothing', () => {
    const s = withHeadStart(3, 0, { equipment: { ...noEquipment(), weapon: 'maul:2' }, components: { hide: 1, scrap: 2, tusk: 0 }, floor: 3, hp: 0 });
    const next = blackout(s);
    expect(next.floor).toBe(1);
    expect(next.equipment).toEqual(s.equipment);
    expect(next.components).toEqual(s.components);
  });

  it('is saved, and a version 11 save loads at level 0 with nothing handed out', () => {
    const saved = deserialize(serialize(withHeadStart(2, 5)));
    expect(saved.prestige.upgrades.headStart).toBe(2);
    const v11 = JSON.parse(serialize(withHeadStart(0, 9, { equipment: { ...noEquipment(), weapon: 'maul:2' } })));
    v11.version = 11;
    delete v11.prestige.upgrades.headStart;
    v11.prestige.upgrades.legacy = 2;
    const loaded = deserialize(JSON.stringify(v11));
    expect(loaded.version).toBe(14);
    expect(loaded.prestige).toMatchObject({ points: 9, upgrades: { legacy: 2, headStart: 0 } });
    expect(loaded.equipment.weapon).toBe('maul:2');
  });

  it('a save with a Head Start level past the last one is invalid', () => {
    const bad = JSON.parse(serialize(withHeadStart(0, 0, { gold: 55 })));
    bad.prestige.upgrades.headStart = DEFAULT_BALANCE.headStart.levels.length + 1;
    expect(deserialize(JSON.stringify(bad)).gold).toBe(0);
  });
});
