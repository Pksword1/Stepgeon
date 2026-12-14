import { DEFAULT_BALANCE, heroMaxHp, heroSpeed, type Balance } from '../balance';
import { applySteps } from '../delve';
import { gearStats, getItem, materialName, noEquipment, setHint, setLine, setName, setsCompletedLine, setTheme, takeItem, wearItem, wornSet, type Equipment } from '../gear';
import { prestige } from '../prestige';
import { addToWalkReport } from '../report';
import { deserialize, initialState, serialize } from '../state';
import type { GameState } from '../types';

const eq = (over: Partial<Equipment>): Equipment => ({ ...noEquipment(), ...over });

/** Floors of 100 with one weak enemy at the halfway mark that always drops Boots; no chests. */
const BOOTS: Balance = {
  ...DEFAULT_BALANCE,
  heroHp: 1000,
  floorBaseLength: 100,
  floorLengthGrowth: 1,
  enemyPositions: [0.5],
  enemyBaseHp: 1,
  enemyHpGrowth: 1,
  enemyBaseAttack: 1,
  enemyAttackGrowth: 1,
  enemyTypes: { grunt: { name: 'Grunt', hp: 1, attack: 1, gold: 1, swing: 1 } },
  biomes: [{ id: 'test', name: 'Test', roster: [['grunt']] }],
  gear: { ...DEFAULT_BALANCE.gear, chestChance: 0, loot: { grunt: { chance: 1, kinds: { boots: 1 }, rare: 0, epic: 0 } } },
};

describe('armor sets', () => {
  it('cycles themes down the tiers, past the last material', () => {
    expect([1, 2, 3, 4, 5, 6].map((t) => setTheme(t))).toEqual(['keen', 'guard', 'swift', 'keen', 'guard', 'swift']);
    expect(setName(11)).toBe('Dragon +1 set (Guard)');
    expect(materialName(4)).toBe('Iron');
  });

  it('counts helm, mail and boots of one material, any rarity, never the weapon', () => {
    expect(wornSet(eq({ head: 'helm:4', body: 'mail:4:rare', feet: 'boots:4:epic' }))).toEqual({ tier: 4, pieces: 3, theme: 'keen' });
    expect(wornSet(eq({ weapon: 'maul:4', head: 'helm:4', body: 'mail:2' }))).toBeNull();
    expect(wornSet(eq({ head: 'helm:2', body: 'mail:2', feet: 'boots:3' }))).toEqual({ tier: 2, pieces: 2, theme: 'guard' });
  });

  it('Keen adds dodge and crit points: 2 pieces +3, 3 pieces +8 (not both)', () => {
    const two = gearStats(eq({ head: 'helm:1', feet: 'boots:1' }));
    const three = gearStats(eq({ head: 'helm:1', body: 'mail:1', feet: 'boots:1' }));
    expect(two).toMatchObject({ dodge: 0.08, crit: 0.06 }); // 5% + 3, 3% + 3
    expect(three).toMatchObject({ dodge: 0.13, crit: 0.11 }); // 5% + 8, 3% + 8
  });

  it('keeps the dodge and crit caps', () => {
    const b: Balance = { ...DEFAULT_BALANCE, gear: { ...DEFAULT_BALANCE.gear, dodgeCap: 0.1, critCap: 0.1 } };
    expect(gearStats(eq({ head: 'helm:1', body: 'mail:1', feet: 'boots:1' }), b)).toMatchObject({ dodge: 0.1, crit: 0.1 });
  });

  it('Guard adds a share of the armor from gear, rounded up: a full Copper set 1 → 2', () => {
    expect(gearStats(eq({ head: 'helm:2', body: 'mail:2', feet: 'boots:2' })).armor).toBe(2);
    const plain = gearStats(eq({ head: 'helm:5', body: 'mail:2', feet: 'boots:3' })).armor + gearStats(eq({ body: 'mail:5' })).armor;
    const pieces = (ids: Partial<Equipment>) => gearStats(eq(ids)).armor;
    const sum = pieces({ head: 'helm:2' }) + pieces({ body: 'mail:2' }) + pieces({ feet: 'boots:2' });
    expect(pieces({ head: 'helm:2', body: 'mail:2', feet: 'boots:2' })).toBe(sum + Math.ceil(sum * 0.5));
    const two = pieces({ body: 'mail:2' }) + pieces({ feet: 'boots:2' });
    expect(pieces({ body: 'mail:2', feet: 'boots:2' })).toBe(two + Math.ceil(two * 0.25));
    expect(plain).toBeGreaterThan(0);
  });

  it('Swift multiplies Speed: 2 pieces ×1.1, 3 pieces ×1.25', () => {
    expect(gearStats(eq({ head: 'helm:3', body: 'mail:3' })).speed).toBeCloseTo(1.1);
    expect(gearStats(eq({ head: 'helm:3', body: 'mail:3', feet: 'boots:3' })).speed).toBeCloseTo(1.25);
    const s = { ...initialState(BOOTS), equipment: eq({ head: 'helm:3', body: 'mail:3' }) };
    expect(applySteps(s, 10, BOOTS).state.distance).toBeCloseTo(11);
    expect(heroSpeed(s.upgrades, s.prestige.upgrades, BOOTS, 1.1)).toBeCloseTo(1.1);
  });

  it('taking a piece off drops to the 2-piece bonus', () => {
    const full: GameState = { ...initialState(), equipment: eq({ head: 'helm:3', body: 'mail:3', feet: 'boots:3' }), bag: ['boots:4'] };
    const swapped = wearItem(full, 'boots:4');
    expect(wornSet(swapped.equipment)).toEqual({ tier: 3, pieces: 2, theme: 'swift' });
  });

  it('never changes HP: completing or breaking a set leaves current and max HP alone', () => {
    const s: GameState = { ...initialState(), hp: 40, equipment: eq({ head: 'helm:2', body: 'mail:2' }), bag: ['boots:2'] };
    const max = heroMaxHp(s.upgrades, s.prestige.upgrades);
    const worn = wearItem(s, 'boots:2');
    expect(wornSet(worn.equipment)?.pieces).toBe(3);
    expect(worn.hp).toBe(40);
    expect(heroMaxHp(worn.upgrades, worn.prestige.upgrades)).toBe(max);
  });

  it('auto-equip judges a piece on its own, so a better drop can break a set', () => {
    const s: GameState = { ...initialState(BOOTS), equipment: eq({ head: 'helm:5', body: 'mail:5', feet: 'boots:1' }), floor: 9, deepestFloor: 9 };
    const { state } = applySteps(s, 60, BOOTS); // floor 9: tier 3 Boots drop and beat Wooden ones
    expect(state.equipment.feet).toBe('boots:3');
    expect(wornSet(state.equipment)).toEqual({ tier: 5, pieces: 2, theme: 'guard' });
    const copper: GameState = { ...initialState(), equipment: eq({ head: 'helm:2', body: 'mail:2', feet: 'boots:2' }) };
    const taken = takeItem(copper, 'mail:4');
    expect(taken.equipment.body).toBe('mail:4');
    expect(wornSet(taken.equipment)).toEqual({ tier: 2, pieces: 2, theme: 'guard' });
  });

  it('reports a set completed by a drop, and the card adds them up', () => {
    const s: GameState = { ...initialState(BOOTS), equipment: eq({ head: 'helm:1', body: 'mail:1' }) };
    const { state, report } = applySteps(s, 60, BOOTS);
    expect(state.equipment.feet).toBe('boots:1');
    expect(report.setsCompleted).toEqual([1]);
    // The next kill drops a duplicate: nothing new completed.
    const again = applySteps(state, 100, BOOTS);
    expect(again.report.setsCompleted).toEqual([]);
    const card = addToWalkReport(addToWalkReport(initialState(), report, 'a'), { ...report, setsCompleted: [4] }, 'b').walkReport;
    expect(card?.setsCompleted).toEqual([1, 4]);
  });

  it('resolves a walk in bulk the same as step by step when a Swift set comes together', () => {
    const b: Balance = { ...BOOTS, gear: { ...BOOTS.gear, sets: { ...BOOTS.gear.sets, cycle: ['swift'] } } };
    const start: GameState = { ...initialState(b, 3), equipment: eq({ head: 'helm:1', body: 'mail:1' }) };
    let one = start;
    for (let i = 0; i < 400; i++) one = applySteps(one, 1, b).state;
    const bulk = applySteps(start, 400, b).state;
    expect(bulk.floor).toBe(one.floor);
    expect(bulk.distance).toBeCloseTo(one.distance);
    expect(bulk.equipment).toEqual(one.equipment);
  });

  it('describes the worn set for the Gear screen', () => {
    expect(setLine({ tier: 4, pieces: 2, theme: 'keen' })).toBe('Iron set 2/3 · Keen: +3% dodge and crit (3/3: +8% dodge and crit)');
    expect(setLine({ tier: 2, pieces: 3, theme: 'guard' })).toBe('Copper set 3/3 · Guard: +50% armor');
  });

  it('hints what a recipe would do for its set', () => {
    const worn = eq({ head: 'helm:4', feet: 'boots:4', body: 'mail:3' });
    expect(setHint(worn, getItem('mail:4')!)).toBe('Completes the Iron set (Keen)');
    expect(setHint(eq({ head: 'helm:4' }), getItem('mail:4:rare')!)).toBe('Iron set 2/3');
    expect(setHint(eq({ head: 'helm:4' }), getItem('mail:5')!)).toBeNull();
    expect(setHint(worn, getItem('maul:4')!)).toBeNull();
    expect(setHint(worn, getItem('boots:4:epic')!)).toBeNull(); // replaces a piece of the same set
  });

  it('names completed sets on the card', () => {
    expect(setsCompletedLine([])).toBeNull();
    expect(setsCompletedLine([4])).toBe('Completed the Iron set (Keen)');
    expect(setsCompletedLine([1, 2])).toBe('Completed the Wooden set (Keen), Copper set (Guard)');
  });

  it('is lost with the gear on prestige', () => {
    const s: GameState = { ...initialState(), deepestFloor: 10, equipment: eq({ head: 'helm:3', body: 'mail:3' }) };
    expect(wornSet(prestige(s).equipment)).toBeNull();
  });
});

describe('save version 11', () => {
  it('loads a version 10 save with no sets on the card, and worn gear counts at once', () => {
    const s: GameState = {
      ...initialState(),
      equipment: eq({ head: 'helm:4', body: 'mail:4' }),
      walkReport: { ...applySteps(initialState(), 0).report, steps: 10, since: '2026-12-13T08:00:00.000Z' },
    };
    const raw = JSON.parse(serialize(s));
    delete raw.walkReport.setsCompleted;
    const loaded = deserialize(JSON.stringify({ ...raw, version: 10 }));
    expect(loaded.version).toBe(12);
    expect(loaded.walkReport?.setsCompleted).toEqual([]);
    expect(wornSet(loaded.equipment)).toEqual({ tier: 4, pieces: 2, theme: 'keen' });
  });

  it('keeps sets on the card through a save', () => {
    const s: GameState = { ...initialState(), walkReport: { ...applySteps(initialState(), 0).report, steps: 10, setsCompleted: [2, 5], since: 'x' } };
    expect(deserialize(serialize(s)).walkReport?.setsCompleted).toEqual([2, 5]);
  });
});
