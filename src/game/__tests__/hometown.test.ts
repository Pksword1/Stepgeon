import { DEFAULT_BALANCE, enemyAttack, enemyGold, enemyMaxHp, floorEnemyAttack, floorEnemyHp, heroAttack } from '../balance';
import { applySteps, applyStepsWithTimeline, blackout } from '../delve';
import {
  brew,
  build,
  buildBlock,
  buildingCost,
  canDrink,
  canRepeat,
  collectTown,
  drink,
  emptyHometown,
  hometownOpen,
  homestonesLine,
  maxBrew,
  nextReveal,
  plant,
  potionBonus,
  potionEffect,
  repeatAll,
  townWaits,
  waitLabel,
  type Hometown,
} from '../hometown';
import { prestige } from '../prestige';
import { addToWalkReport } from '../report';
import { deserialize, initialState, serialize } from '../state';
import { timelineSteps } from '../timeline';
import type { GameState } from '../types';

const b = DEFAULT_BALANCE;
const HOUR = 3_600_000;
const T0 = Date.UTC(2027, 0, 1, 8);

/** A game whose lifetime (and run) deepest floor is `deepest`, with some of the town set. */
function town(deepest: number, over: Partial<Hometown> = {}, state: Partial<GameState> = {}): GameState {
  const s = initialState(b, 1);
  return {
    ...s,
    deepestFloor: deepest,
    records: { ...s.records, deepestFloor: deepest },
    hometown: { ...emptyHometown(b), ...over },
    ...state,
  };
}
const empty = { crop: null, readyAt: null };
const idle = { crop: null, count: 0, readyAt: null };
const hide = (n: number) => ({ components: { hide: n, scrap: 0, tusk: 0 } });
/** A hero who crosses floors fast and never falls. */
const strong = { upgrades: { attack: 30, hp: 30, speed: 12 }, hp: 1e7 };

describe('opening and reveals', () => {
  it('opens at lifetime deepest floor 2', () => {
    expect(hometownOpen(town(1))).toBe(false);
    expect(hometownOpen(town(2))).toBe(true);
  });

  it('names the next thing and its floor', () => {
    expect(nextReveal(town(3))).toMatchObject({ name: 'Stove', floor: 5 });
    expect(nextReveal(town(7))).toMatchObject({ name: 'Glowcap seeds', floor: 13 });
    expect(nextReveal(town(13))).toBeNull();
  });
});

describe('Homestones', () => {
  it('carries the remainder: 300 then 200 steps pay 1', () => {
    const a = applySteps(town(5, {}, { deepestFloor: 5 }), 300, b);
    expect(a.report.homestonesEarned).toBe(0);
    const c = applySteps(a.state, 200, b);
    expect(c.report.homestonesEarned).toBe(1);
    expect(c.state.hometown).toMatchObject({ homestones: 1, stepRemainder: 0 });
  });

  it('pays 1 per new deepest floor of the run, on top of the steps', () => {
    const { report, state } = applySteps(town(4, {}, { ...strong, floor: 4 }), 1000, b);
    expect(state.deepestFloor).toBeGreaterThan(5);
    expect(report.homestonesEarned).toBe(2 + state.deepestFloor - 4);
  });

  it('pays nothing for floors climbed again', () => {
    const { report, state } = applySteps(town(200, {}, strong), 1000, b);
    expect(state.floor).toBeGreaterThan(5);
    expect(report.homestonesEarned).toBe(2);
  });

  it('counts steps only from floor 2 on', () => {
    const weak = applySteps(initialState(b, 1), 250, b);
    expect(weak.state.records.deepestFloor).toBe(1);
    expect(weak.state.hometown).toMatchObject({ homestones: 0, stepRemainder: 0 });
    // Reaching floor 2 partway counts the rest of the walk, the same as step by step.
    const start = { ...initialState(b, 1), ...strong, upgrades: { ...strong.upgrades, speed: 2 } };
    const bulk = applySteps(start, 620, b).state;
    let one = start;
    for (let i = 0; i < 620; i++) one = applySteps(one, 1, b).state;
    expect(bulk.records.deepestFloor).toBeGreaterThan(1);
    expect(one.hometown).toEqual(bulk.hometown);
    expect(bulk.hometown.homestones * 500 + bulk.hometown.stepRemainder).toBeLessThan(620 + 500 * (bulk.deepestFloor - 1));
  });

  it('add up on the card', () => {
    const walk = { ...applySteps(town(5), 3000, b).report, homestonesEarned: 6 };
    const s = addToWalkReport(addToWalkReport(town(5), walk, 'x'), { ...walk, homestonesEarned: 3 }, 'y');
    expect(s.walkReport?.homestonesEarned).toBe(9);
    expect(homestonesLine(9)).toBe('Earned 9 Homestones');
    expect(homestonesLine(1)).toBe('Earned 1 Homestone');
    expect(homestonesLine(0)).toBeNull();
  });
});

describe('building', () => {
  it('builds the Farm with one plot for 5', () => {
    const s = build(town(2, { homestones: 6 }), 'farm');
    expect(s.hometown).toMatchObject({ homestones: 1, plots: [empty] });
    expect(buildBlock(s, 'farm')).toBe('done');
  });

  it('builds the Stove at floor 5 for 10, not earlier and not short', () => {
    const short = town(5, { homestones: 9 });
    const early = town(4, { homestones: 50 });
    expect(buildBlock(short, 'stove')).toBe('short');
    expect(buildBlock(early, 'stove')).toBe('floor');
    expect(build(short, 'stove')).toBe(short);
    expect(build(early, 'stove')).toBe(early);
    expect(build(town(5, { homestones: 10 }), 'stove').hometown).toMatchObject({ homestones: 0, stove: idle });
  });

  it('adds a second and third plot at floor 7 for 15 and 33, and no fourth', () => {
    expect(buildBlock(town(7, { homestones: 99 }), 'plot')).toBe('farm');
    let s = town(7, { homestones: 50, plots: [empty] });
    expect(buildingCost(s, 'plot')).toBe(15);
    s = build(s, 'plot');
    expect(buildingCost(s, 'plot')).toBe(33);
    s = build(s, 'plot');
    expect(s.hometown).toMatchObject({ homestones: 2, plots: [empty, empty, empty] });
    expect(buildingCost(s, 'plot')).toBeNull();
    expect(buildBlock(s, 'plot')).toBe('done');
  });
});

describe('crops', () => {
  const planted = () => plant(town(2, { plots: [empty] }), 0, 'sunroot', T0);

  it('are collected once ripe, not before', () => {
    const s = planted();
    expect(collectTown(s, T0 + 2 * HOUR - 1)).toBe(s);
    const done = collectTown(s, T0 + 2 * HOUR);
    expect(done.hometown.herbs.sunroot).toBe(3);
    expect(done.hometown.plots).toEqual([{ crop: 'sunroot', readyAt: null }]);
  });

  it('pay once after a week away', () => {
    const done = collectTown(planted(), T0 + 7 * 24 * HOUR);
    expect(done.hometown.herbs.sunroot).toBe(3);
    expect(collectTown(done, T0 + 8 * 24 * HOUR)).toBe(done);
  });

  it('wait at most the full growing time when the clock is set back', () => {
    const back = T0 - 24 * HOUR;
    const s = collectTown(planted(), back);
    expect(s.hometown.plots[0].readyAt).toBe(back + 2 * HOUR);
    expect(s.hometown.herbs.sunroot).toBe(0);
  });

  it('need an empty plot and known seeds', () => {
    const s = planted();
    expect(plant(s, 0, 'sunroot', T0)).toBe(s);
    expect(plant(s, 1, 'sunroot', T0)).toBe(s);
    const at12 = town(12, { plots: [empty] });
    expect(plant(at12, 0, 'glowcap', T0)).toBe(at12);
    expect(plant(at12, 0, 'nettle', T0)).toBe(at12);
    expect(plant(town(13, { plots: [empty] }), 0, 'glowcap', T0).hometown.plots[0].readyAt).toBe(T0 + 6 * HOUR);
  });

  it('do not grow by steps', () => {
    const s = planted();
    expect(applySteps(s, 5000, b).state.hometown.plots).toEqual(s.hometown.plots);
  });
});

describe('brewing', () => {
  const herbs = (sunroot: number, glowcap = 0) => ({ herbs: { sunroot, glowcap } });

  it('costs herbs and Hide at the craft tier, and is done after an hour', () => {
    // Deepest floor 7 is tier 2: 2 potions cost 6 Sunroot and 8 Hide.
    const s = town(7, { stove: idle, ...herbs(6) }, hide(10));
    expect(maxBrew(s, 'sunroot')).toBe(2);
    const on = brew(s, 'sunroot', 2, T0);
    expect(on.hometown.herbs.sunroot).toBe(0);
    expect(on.components.hide).toBe(2);
    expect(collectTown(on, T0 + HOUR - 1)).toBe(on);
    const done = collectTown(on, T0 + HOUR);
    expect(done.hometown.potions.sunroot).toBe(2);
    expect(done.hometown.stove).toEqual({ crop: 'sunroot', count: 2, readyAt: null });
  });

  it('is held to a batch of 3, the shelf, the herbs and the Hide', () => {
    expect(maxBrew(town(2, { stove: idle, ...herbs(30) }, hide(100)), 'sunroot')).toBe(3);
    expect(maxBrew(town(2, { stove: idle, ...herbs(30), potions: { sunroot: 5, glowcap: 0 } }, hide(100)), 'sunroot')).toBe(1);
    expect(maxBrew(town(2, { stove: idle, ...herbs(5) }, hide(100)), 'sunroot')).toBe(1);
    expect(maxBrew(town(2, { stove: idle, ...herbs(30) }, hide(3)), 'sunroot')).toBe(1);
  });

  it('does nothing without a stove, while it is busy, for too many, or for an unknown crop', () => {
    const none = town(5, herbs(9), hide(99));
    expect(brew(none, 'sunroot', 1, T0)).toBe(none);
    const s = town(5, { stove: idle, ...herbs(9, 9) }, hide(99));
    for (const n of [0, 1.5, 4]) expect(brew(s, 'sunroot', n, T0)).toBe(s);
    expect(brew(s, 'glowcap', 1, T0)).toBe(s);
    const busy = brew(s, 'sunroot', 1, T0);
    expect(brew(busy, 'sunroot', 1, T0)).toBe(busy);
  });

  it('waits at most the full brewing time when the clock is set back', () => {
    const on = brew(town(5, { stove: idle, ...herbs(3) }, hide(99)), 'sunroot', 1, T0);
    expect(collectTown(on, T0 - 5 * HOUR).hometown.stove?.readyAt).toBe(T0 - 4 * HOUR);
  });
});

describe('Repeat all', () => {
  it('replants the last crops and brews the last potion, as many as can be paid for', () => {
    const s = town(
      13,
      {
        plots: [{ crop: 'sunroot', readyAt: null }, { crop: 'glowcap', readyAt: null }, empty],
        stove: { crop: 'sunroot', count: 3, readyAt: null },
        herbs: { sunroot: 7, glowcap: 9 },
      },
      hide(99),
    );
    const done = repeatAll(s, T0);
    expect(done.hometown.plots).toEqual([{ crop: 'sunroot', readyAt: T0 + 2 * HOUR }, { crop: 'glowcap', readyAt: T0 + 6 * HOUR }, empty]);
    expect(done.hometown.stove).toEqual({ crop: 'sunroot', count: 2, readyAt: T0 + HOUR });
    expect(canRepeat(s)).toBe(true);
    expect(canRepeat(done)).toBe(false);
    expect(repeatAll(done, T0)).toBe(done);
  });
});

describe('townWaits', () => {
  it('is on for an affordable building, an empty plot or a potion to brew', () => {
    expect(townWaits(town(2, { homestones: 4 }))).toBe(false);
    expect(townWaits(town(2, { homestones: 5 }))).toBe(true);
    expect(townWaits(town(2, { plots: [empty] }))).toBe(true);
    const busy = { plots: [{ crop: 'sunroot', readyAt: T0 }], stove: idle };
    expect(townWaits(town(5, busy))).toBe(false);
    expect(townWaits(town(5, { ...busy, herbs: { sunroot: 3, glowcap: 0 } }, hide(99)))).toBe(true);
  });
});

describe('potions', () => {
  const shelf = { potions: { sunroot: 6, glowcap: 6 } };

  it('add steps, not strength, up to 7,500', () => {
    let s = drink(town(13, shelf), 'sunroot');
    expect(s.hometown).toMatchObject({ potions: { sunroot: 5 }, active: { sunroot: 2500 } });
    expect(potionBonus(s.hometown)).toEqual({ attack: 1.2, speed: 1 });
    s = drink(drink(s, 'sunroot'), 'sunroot');
    expect(s.hometown.active.sunroot).toBe(7500);
    expect(potionBonus(s.hometown).attack).toBe(1.2);
    expect(canDrink(s, 'sunroot')).toBe(false);
    expect(drink(s, 'sunroot')).toBe(s);
    expect(canDrink(town(13, { ...shelf, active: { sunroot: 5001, glowcap: 0 } }), 'sunroot')).toBe(false);
    expect(canDrink(town(13, { ...shelf, active: { sunroot: 5000, glowcap: 0 } }), 'sunroot')).toBe(true);
    expect(canDrink(town(13), 'sunroot')).toBe(false);
  });

  it('of two kinds work together, and never heal', () => {
    const hurt = town(13, shelf, { hp: 7 });
    const s = drink(drink(hurt, 'sunroot'), 'glowcap');
    expect(potionBonus(s.hometown)).toEqual({ attack: 1.2, speed: 1.25 });
    expect(s.hp).toBe(7);
  });

  it('Glowcap walks 25% further while it lasts', () => {
    const s = town(13, { active: { sunroot: 0, glowcap: 40 } });
    expect(applySteps(s, 100, b).state.distance).toBeCloseTo(40 * 1.25 + 60);
  });

  it('Sunroot hits for 20% more', () => {
    const fight: Partial<GameState> = { enemyHp: 1000, upgrades: { attack: 10, hp: 20, speed: 0 }, hp: 1600 };
    const atk = (bonus: number) => heroAttack(fight.upgrades!, initialState(b, 1).prestige.upgrades, b, 0, bonus);
    const plain = applySteps(town(2, {}, { ...fight, floor: 1, nextEnemy: 1 }), 5, b).state;
    const buffed = applySteps(town(2, { active: { sunroot: 3, glowcap: 0 } }, { ...fight, floor: 1, nextEnemy: 1 }), 5, b).state;
    expect(1000 - plain.enemyHp!).toBe(5 * atk(1));
    expect(1000 - buffed.enemyHp!).toBe(3 * atk(1.2) + 2 * atk(1));
  });

  it('ending mid-walk give the same game in bulk as 7 steps at a time', () => {
    const start = town(
      13,
      { active: { sunroot: 1003, glowcap: 6400 } },
      { upgrades: { attack: 14, hp: 14, speed: 6 }, hp: 700, deepestFloor: 1 },
    );
    const bulk = applyStepsWithTimeline(start, 20_000, b);
    let s = start;
    let kills = 0;
    for (let n = 0; n < 20_000; n += 7) {
      const r = applySteps(s, Math.min(7, 20_000 - n), b);
      s = r.state;
      kills += r.report.enemiesDefeated;
    }
    const round = (x: GameState) => ({ ...x, distance: Math.round(x.distance * 1e6) / 1e6 });
    expect(round(s)).toEqual(round(bulk.state));
    expect(kills).toBe(bulk.report.enemiesDefeated);
    expect(bulk.state.hometown.active).toEqual({ sunroot: 0, glowcap: 0 });
    // Plain walks count every step on the timeline, potions or not.
    expect(timelineSteps(applyStepsWithTimeline(start, 1500, b).timeline.segments)).toBe(1500);
  });
});

describe('blackout and prestige', () => {
  it('keep the whole town', () => {
    const s = town(12, {
      homestones: 40,
      plots: [{ crop: 'sunroot', readyAt: T0 }, empty],
      stove: { crop: 'sunroot', count: 2, readyAt: T0 },
      herbs: { sunroot: 5, glowcap: 0 },
      potions: { sunroot: 3, glowcap: 0 },
      active: { sunroot: 1200, glowcap: 0 },
    });
    expect(blackout(s).hometown).toEqual(s.hometown);
    const p = prestige(s);
    expect(p.prestige.count).toBe(1);
    expect(p.hometown).toEqual(s.hometown);
  });
});

describe('tougher deep floors', () => {
  const plain = { ...b, deepGrowth: 1 };
  it('start after floor 10 and compound 15% a floor, on HP and attack', () => {
    for (const f of [1, 10]) {
      expect(floorEnemyHp(f, b)).toBe(floorEnemyHp(f, plain));
      expect(enemyAttack(f, 0, b)).toBe(enemyAttack(f, 0, plain));
    }
    expect(floorEnemyHp(12, b) / floorEnemyHp(12, plain)).toBeCloseTo(1.15 ** 2);
    expect(floorEnemyAttack(12, b) / floorEnemyAttack(12, plain)).toBeCloseTo(1.15 ** 2);
    expect(enemyMaxHp(12, 0, b)).toBeGreaterThan(enemyMaxHp(12, 0, plain));
  });

  it('leave gold alone', () => {
    const perm = initialState(b, 1).prestige.upgrades;
    expect(enemyGold(20, 0, perm, b)).toBe(enemyGold(20, 0, perm, plain));
  });
});

describe('save version 15', () => {
  it('round-trips a town', () => {
    const s = town(13, {
      homestones: 7,
      stepRemainder: 123,
      plots: [{ crop: 'glowcap', readyAt: T0 }, empty],
      stove: { crop: 'sunroot', count: 2, readyAt: null },
      active: { sunroot: 1200, glowcap: 0 },
    });
    expect(deserialize(serialize(s))).toEqual(s);
  });

  it('loads a version 14 save with progress kept and an empty town', () => {
    const { hometown: _h, ...rest } = town(14, {}, { gold: 77 });
    const { homestonesEarned: _e, ...card } = applySteps(town(14), 500, b).report;
    const loaded = deserialize(JSON.stringify({ ...rest, version: 14, walkReport: { ...card, since: 'x' } }));
    expect(loaded).toMatchObject({ version: 15, gold: 77, deepestFloor: 14, hometown: emptyHometown(b) });
    expect(loaded.walkReport).toMatchObject({ steps: 500, homestonesEarned: 0 });
    expect(buildBlock(loaded, 'farm')).toBe('short');
    expect(nextReveal(loaded)).toBeNull();
  });

  it('treats a broken town as an invalid save', () => {
    const bad: unknown[] = [
      undefined,
      { ...emptyHometown(b), homestones: -1 },
      { ...emptyHometown(b), herbs: { nettle: 1 } },
      { ...emptyHometown(b), plots: [{ crop: 'nettle', readyAt: 1 }] },
      { ...emptyHometown(b), plots: [{ crop: null, readyAt: 1 }] },
      { ...emptyHometown(b), stove: { crop: 'sunroot', count: -1, readyAt: 1 } },
    ];
    for (const hometown of bad) expect(deserialize(JSON.stringify({ ...town(9), gold: 5, hometown })).gold).toBe(0);
  });
});

describe('labels', () => {
  it('say what a potion does and how long a wait is', () => {
    expect(potionEffect('sunroot')).toBe('+20% Attack for 2,500 steps');
    expect(potionEffect('glowcap')).toBe('+25% Speed for 2,500 steps');
    expect(waitLabel(T0 + 80 * 60_000, T0)).toBe('1 h 20 min');
    expect(waitLabel(T0 + 2 * HOUR, T0)).toBe('2 h');
    expect(waitLabel(T0 + 30_000, T0)).toBe('1 min');
    expect(waitLabel(T0, T0)).toBe('ready');
  });
});
