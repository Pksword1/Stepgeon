import { heroAttack, heroMaxHp, heroSpeed, legacyMultipliers, permanentCost } from '../balance';
import { buyPermanent, canBuyPermanent, canPrestige, nextPermanentCost, pendingPrestigePoints, prestige } from '../prestige';
import { deserialize, initialState, serialize } from '../state';
import type { GameState } from '../types';

describe('prestige', () => {
  it('is locked before floor 10', () => {
    const s = { ...initialState(), deepestFloor: 9 };
    expect(canPrestige(s)).toBe(false);
    expect(prestige(s)).toBe(s);
  });

  it('pays points for the deepest floor and resets the run', () => {
    const s = {
      ...initialState(),
      floor: 7,
      distance: 120,
      deepestFloor: 15,
      gold: 999,
      hp: 12,
      upgrades: { attack: 4, hp: 3, speed: 2 },
      totalSteps: 50_000,
    };
    expect(pendingPrestigePoints(s)).toBe(21);
    const next = prestige(s);
    expect(next).toMatchObject({
      floor: 1,
      distance: 0,
      deepestFloor: 1,
      gold: 0,
      hp: 100,
      upgrades: { attack: 0, hp: 0, speed: 0 },
      totalSteps: 50_000,
    });
    expect(next.prestige).toMatchObject({ points: 21, count: 1 });
  });

  it('keeps permanent upgrades through a prestige and applies them', () => {
    let s = { ...initialState(), deepestFloor: 10, prestige: { points: 3, count: 0, upgrades: { might: 0, vigor: 0, stride: 0, greed: 0, legacy: 0, headStart: 0 } } };
    s = buyPermanent(s, 'vigor'); // costs 1
    s = buyPermanent(s, 'vigor'); // costs 2
    expect(s.prestige.points).toBe(0);
    expect(s.prestige.upgrades.vigor).toBe(2);
    const after = prestige(s);
    expect(after.prestige.upgrades.vigor).toBe(2);
    expect(after.hp).toBe(140);
  });

  it('cannot buy a permanent upgrade without points', () => {
    const s = initialState();
    expect(buyPermanent(s, 'might')).toBe(s);
  });
});

describe('Legacy', () => {
  const noPerm = { might: 0, vigor: 0, stride: 0, greed: 0, legacy: 0, headStart: 0 };
  const withPoints = (points: number, legacy = 0): GameState => ({
    ...initialState(),
    prestige: { points, count: 1, upgrades: { ...noPerm, legacy } },
  });

  it('costs 5 × 1.6^level, rounded up', () => {
    expect([0, 1, 2, 3, 4].map((l) => permanentCost('legacy', l))).toEqual([5, 8, 13, 21, 33]);
  });

  it('multiplies Attack, max HP and Speed, and tops up current HP', () => {
    const s = { ...withPoints(6), hp: 60 };
    const next = buyPermanent(s, 'legacy');
    expect(next.prestige.points).toBe(1);
    expect(next.prestige.upgrades.legacy).toBe(1);
    const lv = { attack: 4, hp: 4, speed: 4 };
    const p0 = { ...noPerm, might: 2, vigor: 2, stride: 2 };
    const p1 = { ...p0, legacy: 1 };
    const raw = (n: number) => Math.round(n);
    expect(heroAttack(lv, p1)).toBe(raw(5 * 1.15 ** 4 * 1.4 * 1.15));
    expect(heroMaxHp(lv, p1)).toBe(raw(100 * 1.15 ** 4 * 1.4 * 1.15));
    expect(heroSpeed(lv, p1) / heroSpeed(lv, p0)).toBeCloseTo(1.03);
    expect(heroMaxHp(next.upgrades, next.prestige.upgrades)).toBe(115);
    expect(next.hp).toBe(75); // 60 + the 15 max HP gained
  });

  it('compounds: level 10 is about ×4.05 Attack and HP, ×1.34 Speed', () => {
    const m = legacyMultipliers(10);
    expect(m.attackHp).toBeCloseTo(4.05, 2);
    expect(m.speed).toBeCloseTo(1.34, 2);
    expect(heroMaxHp({ attack: 0, hp: 0, speed: 0 }, { ...noPerm, legacy: 10 })).toBe(405);
  });

  it('cannot be bought without enough points', () => {
    const s = withPoints(7, 1);
    expect(nextPermanentCost(s, 'legacy')).toBe(8);
    expect(canBuyPermanent(s, 'legacy')).toBe(false);
    expect(buyPermanent(s, 'legacy')).toBe(s);
  });

  it('is kept through prestige, and the fresh hero starts with it', () => {
    const s = { ...withPoints(0, 3), deepestFloor: 10 };
    const after = prestige(s);
    expect(after.prestige.upgrades.legacy).toBe(3);
    expect(after.hp).toBe(Math.round(100 * 1.15 ** 3));
  });

  it('is saved, and a version 7 save loads with Legacy at 0', () => {
    const s = withPoints(30, 2);
    expect(deserialize(serialize(s)).prestige.upgrades.legacy).toBe(2);
    const v7 = JSON.parse(serialize({ ...s, prestige: { ...s.prestige, upgrades: { ...noPerm, might: 4 } } }));
    delete v7.prestige.upgrades.legacy;
    v7.version = 7;
    const loaded = deserialize(JSON.stringify(v7));
    expect(loaded.version).toBe(13);
    expect(loaded.prestige).toMatchObject({ points: 30, upgrades: { might: 4, legacy: 0 } });
  });

  it('treats a version 8 save without a Legacy level as corrupt', () => {
    const raw = JSON.parse(serialize({ ...withPoints(30), gold: 77 }));
    delete raw.prestige.upgrades.legacy;
    expect(deserialize(JSON.stringify(raw)).gold).toBe(0);
  });
});
