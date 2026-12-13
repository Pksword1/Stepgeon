import { DEFAULT_BALANCE } from '../balance';
import { applySteps } from '../delve';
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

  it('is not used by any current rule: same steps give the same game whatever the seed', () => {
    const a = initialState(DEFAULT_BALANCE, 1);
    const b = initialState(DEFAULT_BALANCE, 987654321);
    const strip = ({ rng: _r, ...rest }: typeof a) => rest;
    const ra = applySteps(a, 30_000);
    const rb = applySteps(b, 30_000);
    expect(strip(ra.state)).toEqual(strip(rb.state));
    expect(ra.report).toEqual(rb.report);
    expect(ra.state.rng).toBe(a.rng);
    const rich = { ...ra.state, gold: 1e6, deepestFloor: 12, prestige: { ...ra.state.prestige, points: 50 } };
    expect(buyUpgrade(rich, 'attack').rng).toBe(a.rng);
    expect(prestige(rich).rng).toBe(a.rng);
    expect(buyPermanent(rich, 'might').rng).toBe(a.rng);
  });
});
