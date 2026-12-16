import { DEFAULT_BALANCE, type Balance } from '../balance';
import { applySteps } from '../delve';
import { wearItem } from '../gear';
import { buyPermanent, prestige } from '../prestige';
import { isRngState, makeRng, nextRandom, seedRng } from '../rng';
import { deserialize, initialState, serialize } from '../state';
import { buyUpgrade } from '../upgrades';

const draw = (state: number, n: number) => {
  const out: number[] = [];
  let s = state;
  for (let i = 0; i < n; i++) {
    const r = nextRandom(s);
    out.push(r.value);
    s = r.state;
  }
  return { out, state: s };
};

describe('seeded random numbers', () => {
  it('gives the same sequence from the same state', () => {
    expect(draw(seedRng(7), 20).out).toEqual(draw(seedRng(7), 20).out);
  });

  it('gives different sequences for different seeds', () => {
    expect(draw(seedRng(7), 5).out).not.toEqual(draw(seedRng(8), 5).out);
  });

  it('draws floats in [0, 1) and keeps the state a uint32', () => {
    const { out, state } = draw(seedRng(123), 1000);
    expect(out.every((v) => v >= 0 && v < 1)).toBe(true);
    expect(isRngState(state)).toBe(true);
    expect(new Set(out).size).toBeGreaterThan(990);
  });

  it('moves on only when the new state is kept', () => {
    const s = seedRng(5);
    const a = nextRandom(s);
    expect(nextRandom(s).value).toBe(a.value);
    expect(nextRandom(a.state).value).not.toBe(a.value);
  });

  it('carries on the same sequence after a save and reload', () => {
    const first = draw(seedRng(99), 3);
    const saved = { ...initialState(), rng: first.state };
    const reloaded = deserialize(serialize(saved));
    expect(draw(reloaded.rng, 3).out).toEqual(draw(first.state, 3).out);
  });

  it('matches the wrapper the simulator uses', () => {
    const rng = makeRng(11);
    expect([rng(), rng(), rng()]).toEqual(draw(seedRng(11), 3).out);
  });

  it('normalises any seed to a valid state', () => {
    for (const seed of [-1, 2 ** 40, 1.7, NaN, Infinity]) expect(isRngState(seedRng(seed))).toBe(true);
  });

  it('draws nothing without a chance to dodge or crit: same steps give the same game whatever the seed', () => {
    const calm: Balance = {
      ...DEFAULT_BALANCE,
      gear: { ...DEFAULT_BALANCE.gear, dropChance: 0, loot: {}, chestChance: 0 },
      logbook: { ...DEFAULT_BALANCE.logbook, creatureChance: { quick: 0, middle: 0, heavy: 0 }, placeChance: 0 },
      enemyTypes: Object.fromEntries(
        Object.entries(DEFAULT_BALANCE.enemyTypes).map(([id, t]) => [id, { ...t, dodge: 0, crit: 0 }]),
      ),
    };
    const a = initialState(calm, 1);
    const b = initialState(calm, 987654321);
    const strip = ({ rng: _r, logbook: { rng: _l, ...lb }, ...rest }: typeof a) => ({ ...rest, logbook: lb });
    const ra = applySteps(a, 30_000, calm);
    const rb = applySteps(b, 30_000, calm);
    expect(strip(ra.state)).toEqual(strip(rb.state));
    expect(ra.report).toEqual(rb.report);
    expect(ra.state.rng).toBe(a.rng);
  });

  it('is drawn only in fights, drops and chests: walking, upgrades, buying permanents and swapping gear leave it alone', () => {
    const s = initialState(DEFAULT_BALANCE, 5);
    expect(applySteps(s, 200).state.rng).toBe(s.rng); // floor 1's first Rat stands 270 steps in
    const rich = { ...s, gold: 1e6, deepestFloor: 12, bag: ['sword:1'], prestige: { ...s.prestige, points: 50 } };
    expect(buyUpgrade(rich, 'attack').rng).toBe(s.rng);
    // Prestige starts floor 1, which draws once for its chest; with no chests, nothing.
    expect(prestige(rich).rng).toBe(nextRandom(s.rng).state);
    const noChests = { ...DEFAULT_BALANCE, gear: { ...DEFAULT_BALANCE.gear, chestChance: 0 } };
    expect(prestige(rich, noChests).rng).toBe(s.rng);
    expect(buyPermanent(rich, 'might').rng).toBe(s.rng);
    expect(wearItem(rich, 'sword:1').rng).toBe(s.rng);
  });

  it('changes the fight with the seed once a side can dodge or crit', () => {
    const outcomes = new Set([1, 2, 3, 4, 5, 6].map((seed) => applySteps(initialState(DEFAULT_BALANCE, seed), 3000).state.hp));
    expect(outcomes.size).toBeGreaterThan(1);
  });
});
