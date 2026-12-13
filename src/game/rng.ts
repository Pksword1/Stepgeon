/**
 * Seeded random numbers (Mulberry32). The whole generator state is one
 * unsigned 32-bit integer, saved with the game, so every random outcome can be
 * replayed exactly from a save. Pure: drawing returns the number and the next
 * state; keep the new state or the same number comes out again.
 */

/** Turn any number into a valid generator state. */
export function seedRng(seed: number): number {
  return (Number.isFinite(seed) ? Math.trunc(seed) : 0) >>> 0;
}

/** A float in [0, 1) and the state to keep for the next draw. */
export function nextRandom(state: number): { value: number; state: number } {
  const next = (state + 0x6d2b79f5) >>> 0;
  let t = next;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return { value: ((t ^ (t >>> 14)) >>> 0) / 4294967296, state: next };
}

/** Mutable wrapper for code that draws many numbers in a row (the simulator). */
export function makeRng(seed: number): () => number {
  let state = seedRng(seed);
  return () => {
    const r = nextRandom(state);
    state = r.state;
    return r.value;
  };
}

export const isRngState = (v: unknown): v is number =>
  typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= 0xffffffff;
