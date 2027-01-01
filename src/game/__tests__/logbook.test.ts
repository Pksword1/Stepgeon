import { DEFAULT_BALANCE, heroAttack, type Balance } from '../balance';
import { craft } from '../crafting';
import { applySteps, startFloor } from '../delve';
import { gainItem } from '../gear';
import {
  bonusLine,
  countsLine,
  creatureIds,
  creatureRole,
  emptyLogbook,
  itemEntry,
  itemEntryCount,
  logbookBonus,
  logbookLine,
  logItem,
  logKill,
  placeIds,
  type Logbook,
} from '../logbook';
import { buyPermanent, prestige } from '../prestige';
import { addToWalkReport } from '../report';
import { deserialize, initialState, serialize } from '../state';
import type { DelveReport, GameState } from '../types';

const b = DEFAULT_BALANCE;
const withBook = (over: Partial<Logbook>, s: GameState = initialState(b, 1)): GameState => ({ ...s, logbook: { ...s.logbook, ...over } });
/** Logbook chances turned up or down for a test. */
const chances = (creature: number, place: number, extra: Partial<Balance['logbook']> = {}): Balance => ({
  ...b,
  logbook: { ...b.logbook, creatureChance: { quick: creature, middle: creature, heavy: creature }, placeChance: place, ...extra },
});
/** A hero who beats floor 1-3 enemies in one swing and never falls. */
const strong = (s: GameState = initialState(b, 1)): GameState => ({ ...s, upgrades: { attack: 25, hp: 25, speed: 0 }, hp: 1e6 });

describe('logbook data', () => {
  it('has 15 creatures, 15 places and 150 items', () => {
    expect(creatureIds(b)).toHaveLength(15);
    expect(placeIds(b)).toHaveLength(15);
    expect(new Set(placeIds(b)).size).toBe(15);
    expect(itemEntryCount(b)).toBe(150);
  });

  it('every biome has three places and every enemy type a note', () => {
    for (const biome of b.biomes) expect(biome.places?.length).toBe(3);
    for (const id of creatureIds(b)) expect(b.enemyTypes[id].note).toBeTruthy();
  });

  it('roles come from the line-ups', () => {
    expect(creatureRole('rat')).toBe('quick');
    expect(creatureRole('goblin')).toBe('middle');
    expect(creatureRole('ogre')).toBe('heavy');
    expect(creatureRole('wraith')).toBe('heavy');
    expect(creatureRole('shade')).toBe('quick');
  });

  it('a new game starts with an empty logbook; two seeds get different logbook dice', () => {
    const a = initialState(b, 1);
    expect(a.logbook).toMatchObject({ creatures: [], places: [], items: [], kills: {}, findIn: null });
    expect(initialState(b, 2).logbook.rng).not.toBe(a.logbook.rng);
    expect(emptyLogbook(5).rng).not.toBe(5);
  });
});

describe('creature entries', () => {
  it('a kill counts and, on a winning roll, writes the entry', () => {
    const r = logKill(initialState(b, 1), 'rat', chances(1, 0));
    expect(r.written).toBe('rat');
    expect(r.state.logbook).toMatchObject({ creatures: ['rat'], kills: { rat: 1 } });
  });

  it('once written, only the count goes up and nothing is rolled', () => {
    const s = withBook({ creatures: ['ogre'], kills: { ogre: 4 } });
    const r = logKill(s, 'ogre');
    expect(r.written).toBeNull();
    expect(r.state.logbook.kills.ogre).toBe(5);
    expect(r.state.logbook.rng).toBe(s.logbook.rng);
  });

  it('writes about the chance over many kills', () => {
    let s = initialState(b, 9);
    let written = 0;
    for (let i = 0; i < 2000; i += 1) {
      const r = logKill(s, 'goblin');
      if (r.written) written += 1;
      s = withBook({ creatures: [] }, r.state);
    }
    expect(written / 2000).toBeGreaterThan(0.04);
    expect(written / 2000).toBeLessThan(0.08);
  });

  it('kills in a walk are counted and written', () => {
    const r = applySteps(strong(), 6000, chances(1, 0));
    const kills = Object.values(r.state.logbook.kills).reduce((a, n) => a + n, 0);
    expect(kills).toBe(r.report.enemiesDefeated);
    expect(r.state.logbook.creatures).toEqual(expect.arrayContaining(['rat', 'goblin', 'ogre']));
    expect(r.report.logbookWritten).toEqual(expect.arrayContaining(['rat', 'goblin', 'ogre']));
  });

  it('a mutual knockout still counts the kill', () => {
    const s = { ...initialState(b, 1), floor: 1, distance: 270, enemyHp: 1, hp: 1, nextEnemy: 0 };
    const tie: Balance = { ...b, enemyTypes: { ...b.enemyTypes, rat: { ...b.enemyTypes.rat, dodge: 0 } } };
    const r = applySteps(s, 1, tie);
    expect(r.report.blackouts).toBe(1);
    expect(r.state.logbook.kills.rat).toBe(1);
  });
});

describe('place entries', () => {
  it('walking finds the biome\'s places in order', () => {
    const r = applySteps(strong(), 4000, chances(0, 1 / 50));
    expect(r.state.logbook.places).toEqual(['old-well', 'wine-racks', 'collapsed-stair']);
    expect(r.report.logbookWritten.slice(0, 3)).toEqual(['old-well', 'wine-racks', 'collapsed-stair']);
  });

  it('a biome with every place found finds nothing more', () => {
    const s = withBook({ places: ['old-well', 'wine-racks', 'collapsed-stair'] }, strong());
    const r = applySteps(s, 3000, chances(0, 1));
    expect(r.state.logbook.places).toHaveLength(3);
    expect(r.state.logbook.rng).toBe(s.logbook.rng);
  });

  it('fighting finds nothing', () => {
    // At the first Rat, mid-fight, with a find due on the next walking step.
    const s = withBook({ findIn: 1 }, { ...initialState(b, 1), distance: 270, enemyHp: 1e6, hp: 1e6 });
    const r = applySteps(s, 50);
    expect(r.state.logbook.places).toEqual([]);
    expect(r.state.logbook.findIn).toBe(1);
  });

  it('a repeated biome finds the first biome\'s places', () => {
    const s = startFloor(strong(), 53);
    const r = applySteps({ ...s, chest: false }, 40, chances(0, 1));
    expect(r.state.logbook.places[0]).toBe('old-well');
  });

  it('is the same in bulk as a few steps at a time, finds and kills included', () => {
    const lucky = chances(0.2, 1 / 300);
    const start = initialState(lucky, 4);
    const bulk = applySteps(start, 20_000, lucky).state;
    let s = start;
    for (let i = 0; i < 20_000; i += 7) s = applySteps(s, Math.min(7, 20_000 - i), lucky).state;
    expect(s.logbook.places.length).toBeGreaterThan(0);
    expect({ ...s, distance: 0 }).toEqual({ ...bulk, distance: 0 });
    expect(s.distance).toBeCloseTo(bulk.distance, 6);
  });
});

describe('item entries', () => {
  it('a found item writes its entry, kept or sold as a duplicate', () => {
    const s = { ...initialState(b, 1), equipment: { weapon: null, head: 'helm:2', body: null, feet: null } };
    const g = gainItem(s, 'helm:2');
    expect(g.sold).toBe(1);
    expect(g.state.logbook.items).toEqual(['helm:2']);
  });

  it('rarity is its own entry; materials past Dragon have none', () => {
    expect(itemEntry('mail:4:rare')).toBe('mail:4:rare');
    expect(itemEntry('mail:10:epic')).toBe('mail:10:epic');
    expect(itemEntry('mail:11')).toBeNull();
    const s = logItem(logItem(initialState(b, 1), 'mail:4'), 'mail:4:rare');
    expect(s.logbook.items).toEqual(['mail:4', 'mail:4:rare']);
    expect(logItem(s, 'mail:11').logbook.items).toHaveLength(2);
  });

  it('crafting and the Head Start kit write entries', () => {
    const rich = { ...initialState(b, 1), deepestFloor: 2, components: { hide: 99, scrap: 99, tusk: 99 } };
    expect(craft(rich, 'sword:1').logbook.items).toEqual(['sword:1']);
    const kit = buyPermanent({ ...rich, prestige: { ...rich.prestige, points: 10 } }, 'headStart');
    expect(kit.logbook.items).toEqual(['sword:1']);
  });

  it('drops in a walk land on the report', () => {
    const r = applySteps(strong(), 3000, chances(0, 0));
    expect(r.report.itemsFound.length + r.report.itemsSold).toBeGreaterThan(0);
    expect(r.report.logbookWritten).toEqual(r.state.logbook.items);
  });
});

describe('bonuses', () => {
  it('each creature adds 1% Attack, each place 1 point of chest chance, each item 0.2% gold', () => {
    const lb = { ...emptyLogbook(1), creatures: ['rat', 'goblin', 'ogre', 'bat'], places: ['old-well', 'wine-racks'], items: ['sword:1', 'helm:1', 'mail:1', 'boots:1', 'maul:1'] };
    const bonus = logbookBonus(lb);
    expect(bonus.attack).toBeCloseTo(1.04);
    expect(bonus.chest).toBeCloseTo(0.02);
    expect(bonus.gold).toBeCloseTo(1.01);
    expect(heroAttack({ attack: 0, hp: 0, speed: 0 }, initialState().prestige.upgrades, b, 95, bonus.attack)).toBe(104);
  });

  it('a full logbook caps at +15% Attack, 40% chests and +30% gold', () => {
    const all = { ...emptyLogbook(1), creatures: creatureIds(), places: placeIds(), items: Array.from({ length: 150 }, (_, i) => `x${i}`) };
    const bonus = logbookBonus(all);
    expect(bonus.attack).toBeCloseTo(1.15);
    expect(b.gear.chestChance + bonus.chest).toBeCloseTo(0.4);
    expect(bonus.gold).toBeCloseTo(1.3);
  });

  it('gold from enemies follows the item entries', () => {
    const plain = applySteps(strong(), 2000, chances(0, 0, { goldPerItem: 0 }));
    const rich = applySteps(withBook({ items: Array.from({ length: 100 }, (_, i) => `x${i}`) }, strong()), 2000, chances(0, 0, { goldPerItem: 0.01 }));
    expect(rich.report.goldEarned).toBeGreaterThan(plain.report.goldEarned * 1.5);
  });

  it('chest chance follows the places', () => {
    const count = (s: GameState) => {
      let n = 0;
      let x = s;
      for (let i = 0; i < 400; i += 1) {
        x = startFloor(x, 1);
        if (x.chest) n += 1;
      }
      return n / 400;
    };
    expect(count(withBook({ places: placeIds() }))).toBeGreaterThan(count(initialState(b, 1)) + 0.08);
  });

  it('the logbook\'s dice never change the game\'s', () => {
    const off = chances(0, 0, { attackPerCreature: 0, chestPerPlace: 0, goldPerItem: 0 });
    const on = chances(0.5, 1 / 100, { attackPerCreature: 0, chestPerPlace: 0, goldPerItem: 0 });
    const a = applySteps(initialState(b, 3), 5000, off);
    const c = applySteps(initialState(b, 3), 5000, on);
    expect(c.state.rng).toBe(a.state.rng);
    expect(c.report.itemsFound).toEqual(a.report.itemsFound);
    expect(c.state.hp).toBe(a.state.hp);
    expect(c.state.logbook.creatures.length).toBeGreaterThan(0);
  });
});

describe('kept for life', () => {
  it('prestige and blackout keep the logbook', () => {
    const lb = { creatures: ['rat'], kills: { rat: 1204 }, places: ['old-well'], items: ['sword:1'] };
    const s = withBook(lb, { ...initialState(b, 1), deepestFloor: 12 });
    expect(prestige(s).logbook).toMatchObject(lb);
    const weak = withBook(lb, { ...initialState(b, 1), hp: 1 });
    const r = applySteps(weak, 400);
    expect(r.report.blackouts).toBeGreaterThan(0);
    expect(r.state.logbook.creatures).toContain('rat');
    expect(r.state.logbook.kills.rat).toBeGreaterThanOrEqual(1204);
  });
});

describe('the card and the save', () => {
  const walk = (logbookWritten: string[]): DelveReport => ({
    steps: 100, fromFloor: 1, toFloor: 1, deepestFloor: 1, floorsCleared: 0, enemiesDefeated: 0, goldEarned: 0, blackouts: 0,
    itemsFound: [], chestsOpened: 0, itemsSold: 0, saleGold: 0, componentsGained: {}, setsCompleted: [], logbookWritten, homestonesEarned: 0,
  });

  it('names new entries, creatures and places first, and adds up across walks', () => {
    const once = addToWalkReport(initialState(b, 1), walk(['helm:1', 'goblin', 'old-well']), '2026-12-16T08:00:00Z');
    const card = addToWalkReport(once, walk(['boots:2']), '2026-12-16T12:00:00Z').walkReport;
    expect(card?.logbookWritten).toEqual(['helm:1', 'goblin', 'old-well', 'boots:2']);
    expect(logbookLine(card?.logbookWritten ?? [])).toBe('New in the logbook: Goblin, Old Well, Wooden Helm +1 more');
    expect(logbookLine([])).toBeNull();
    expect(logbookLine(['maul:3:rare'])).toBe('New in the logbook: Rare Bronze Maul');
  });

  it('shows totals and counts', () => {
    const lb = { ...emptyLogbook(1), creatures: ['rat'], places: ['old-well'], items: Array.from({ length: 37 }, (_, i) => `x${i}`) };
    expect(bonusLine(lb)).toBe('Attack +1% · Chests +1% · Gold +7.4%');
    expect(countsLine(lb)).toBe('Creatures 1/15 · Places 1/15 · Items 37/150');
  });

  it('a version 13 save loads with an empty logbook and none on the card', () => {
    const s = { ...initialState(b, 1), records: { deepestFloor: 9, blackouts: 2, enemiesDefeated: 4000 } };
    const { logbook: _l, ...v13 } = { ...s, version: 13, walkReport: { ...walk([]), since: '2026-12-16T08:00:00Z' } };
    const { logbookWritten: _w, ...card13 } = v13.walkReport;
    const loaded = deserialize(JSON.stringify({ ...v13, walkReport: card13 }));
    expect(loaded.version).toBe(15);
    expect(loaded.records.enemiesDefeated).toBe(4000);
    expect(loaded.logbook).toMatchObject({ creatures: [], kills: {}, places: [], items: [], findIn: null });
    expect(loaded.walkReport?.logbookWritten).toEqual([]);
  });

  it('round-trips, and an invalid logbook starts a fresh game', () => {
    const s = withBook({ creatures: ['rat'], kills: { rat: 3 }, places: ['old-well'], items: ['helm:1:rare'], findIn: 900 });
    expect(deserialize(serialize(s))).toEqual(s);
    const bad = { ...s, gold: 55, logbook: { ...s.logbook, creatures: ['dragon'] } };
    expect(deserialize(serialize(bad)).gold).toBe(0);
  });
});
