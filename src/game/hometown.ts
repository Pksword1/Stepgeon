/**
 * The Hometown: Homestones earned by walking build a farm and a stove, crops
 * grow and potions brew by the clock, and a drunk potion helps for a number of
 * steps. Kept through blackout and prestige. Pure: the time (`now`, in ms) is
 * always passed in, and nothing runs in the background.
 */
import { DEFAULT_BALANCE, type Balance } from './balance';
import { craftTier } from './crafting';
import type { Components, GameState } from './types';

const HOUR_MS = 3_600_000;

export type BuildingId = 'farm' | 'plot' | 'stove';

/** A building: revealed by the lifetime deepest floor; costs[i] buys its level i + 1. */
export interface Building {
  name: string;
  floor: number;
  costs: readonly number[];
}

/** A crop and the potion it brews. */
export interface Crop {
  name: string;
  /** Lifetime deepest floor that gives the seeds. */
  floor: number;
  growHours: number;
  /** Herbs per harvest. */
  harvest: number;
  potion: {
    /** Cost of one potion; the components are multiplied by the craft tier. */
    herbs: number;
    components: Components;
    /** Hours a batch takes, whatever its size. */
    brewHours: number;
    /** Multipliers on the hero's final Attack and Speed. */
    attack: number;
    speed: number;
  };
}

export interface HometownBalance {
  /** Lifetime deepest floor that opens the Hometown. */
  floor: number;
  stepsPerHomestone: number;
  /** Homestones for each new deepest floor of the run. */
  homestonesPerFloor: number;
  buildings: Readonly<Record<BuildingId, Building>>;
  crops: Readonly<Record<string, Crop>>;
  /** Steps one potion lasts, and the most that can be lined up of one kind. */
  potionSteps: number;
  potionStepsMax: number;
  /** Most potions in one batch, and on the shelf of each kind. */
  batch: number;
  shelf: number;
}

/** A farm plot: what grows (or last grew) in it, and when it is ripe (ms; null: the plot is empty). */
export interface Plot {
  crop: string | null;
  readyAt: number | null;
}

/** The stove: what it brews (or last brewed), how many, and when they are done (ms; null: idle). */
export interface Brew {
  crop: string | null;
  count: number;
  readyAt: number | null;
}

export interface Hometown {
  homestones: number;
  /** Steps walked toward the next Homestone. */
  stepRemainder: number;
  /** The farm's plots; none until the Farm is built. */
  plots: Plot[];
  /** Null until the Stove is built. */
  stove: Brew | null;
  /** Counts by crop id: herbs, potions on the shelf, and steps left on drunk potions. */
  herbs: Record<string, number>;
  potions: Record<string, number>;
  active: Record<string, number>;
}

export const cropIds = (b: Balance = DEFAULT_BALANCE) => Object.keys(b.hometown.crops);

export function emptyHometown(b: Balance = DEFAULT_BALANCE): Hometown {
  const zero = () => Object.fromEntries(cropIds(b).map((c) => [c, 0]));
  return { homestones: 0, stepRemainder: 0, plots: [], stove: null, herbs: zero(), potions: zero(), active: zero() };
}

const withTown = (s: GameState, town: Partial<Hometown>): GameState => ({ ...s, hometown: { ...s.hometown, ...town } });

export const hometownOpen = (s: GameState, b: Balance = DEFAULT_BALANCE) => s.records.deepestFloor >= b.hometown.floor;

// ---- Homestones ----

/** Homestones for a walk: `steps` of it walked with the town open, and `newFloors` new deepest floors of the run. */
export function earnHomestones(t: Hometown, steps: number, newFloors: number, b: Balance = DEFAULT_BALANCE): { town: Hometown; earned: number } {
  const total = t.stepRemainder + steps;
  const earned = Math.floor(total / b.hometown.stepsPerHomestone) + newFloors * b.hometown.homestonesPerFloor;
  return { town: { ...t, homestones: t.homestones + earned, stepRemainder: total % b.hometown.stepsPerHomestone }, earned };
}

/** The card's line: "Earned 9 Homestones", or null for none. */
export const homestonesLine = (n: number) => (n > 0 ? `Earned ${n.toLocaleString()} Homestone${n === 1 ? '' : 's'}` : null);

// ---- Buildings ----

/** How many levels of a building stand: 0 or 1 for the Farm and the Stove, the extra plots for 'plot'. */
export function buildingLevel(s: GameState, id: BuildingId): number {
  const t = s.hometown;
  if (id === 'stove') return t.stove === null ? 0 : 1;
  return id === 'farm' ? Math.min(1, t.plots.length) : Math.max(0, t.plots.length - 1);
}

/** Homestones for the next level, or null when there is none. */
export const buildingCost = (s: GameState, id: BuildingId, b: Balance = DEFAULT_BALANCE): number | null =>
  b.hometown.buildings[id].costs[buildingLevel(s, id)] ?? null;

/** Why a building can't be built now, or null if it can. */
export type BuildBlock = 'done' | 'floor' | 'farm' | 'short';

export function buildBlock(s: GameState, id: BuildingId, b: Balance = DEFAULT_BALANCE): BuildBlock | null {
  const cost = buildingCost(s, id, b);
  if (cost === null) return 'done';
  if (s.records.deepestFloor < b.hometown.buildings[id].floor) return 'floor';
  if (id === 'plot' && s.hometown.plots.length === 0) return 'farm';
  return s.hometown.homestones < cost ? 'short' : null;
}

/** Pay for a building's next level; it is ready at once. Same state if it can't be built. */
export function build(s: GameState, id: BuildingId, b: Balance = DEFAULT_BALANCE): GameState {
  if (buildBlock(s, id, b) !== null) return s;
  const t = s.hometown;
  const homestones = t.homestones - (buildingCost(s, id, b) as number);
  if (id === 'stove') return withTown(s, { homestones, stove: { crop: null, count: 0, readyAt: null } });
  return withTown(s, { homestones, plots: [...t.plots, { crop: null, readyAt: null }] });
}

/** What the next floors reveal: the nearest building or crop not revealed yet, or null. */
export function nextReveal(s: GameState, b: Balance = DEFAULT_BALANCE): { name: string; floor: number } | null {
  const all = [
    ...Object.values(b.hometown.buildings),
    ...Object.values(b.hometown.crops).map((c) => ({ name: `${c.name} seeds`, floor: c.floor })),
  ].filter((x) => x.floor > s.records.deepestFloor);
  return all.length === 0 ? null : all.reduce((a, x) => (x.floor < a.floor ? x : a));
}

// ---- Farm ----

export const cropKnown = (s: GameState, crop: string, b: Balance = DEFAULT_BALANCE) =>
  Object.prototype.hasOwnProperty.call(b.hometown.crops, crop) && s.records.deepestFloor >= b.hometown.crops[crop].floor;

/** Plant a crop (free) in an empty plot. Same state if it can't be planted. */
export function plant(s: GameState, plot: number, crop: string, now: number, b: Balance = DEFAULT_BALANCE): GameState {
  const p = s.hometown.plots[plot];
  if (!p || p.readyAt !== null || !cropKnown(s, crop, b)) return s;
  const readyAt = now + b.hometown.crops[crop].growHours * HOUR_MS;
  return withTown(s, { plots: s.hometown.plots.map((x, i) => (i === plot ? { crop, readyAt } : x)) });
}

// ---- Stove ----

/** What `count` potions cost now: herbs of their crop, and components at the craft tier. */
export function brewCost(s: GameState, crop: string, count: number, b: Balance = DEFAULT_BALANCE): { herbs: number; components: Components } {
  const { potion } = b.hometown.crops[crop];
  const tier = craftTier(s, b);
  return { herbs: potion.herbs * count, components: Object.fromEntries(Object.entries(potion.components).map(([k, n]) => [k, n * tier * count])) };
}

/** The most potions of a kind the stove can brew now (0 while it is busy or not built). */
export function maxBrew(s: GameState, crop: string, b: Balance = DEFAULT_BALANCE): number {
  const t = s.hometown;
  if (!t.stove || t.stove.readyAt !== null || !cropKnown(s, crop, b)) return 0;
  const one = brewCost(s, crop, 1, b);
  const fits = [b.hometown.batch, b.hometown.shelf - t.potions[crop], Math.floor(t.herbs[crop] / one.herbs)];
  for (const [k, n] of Object.entries(one.components)) fits.push(Math.floor((s.components[k] ?? 0) / n));
  return Math.max(0, Math.min(...fits));
}

/** Brew a batch of `count` potions. Same state if it can't be brewed. */
export function brew(s: GameState, crop: string, count: number, now: number, b: Balance = DEFAULT_BALANCE): GameState {
  if (!Number.isInteger(count) || count < 1 || count > maxBrew(s, crop, b)) return s;
  const cost = brewCost(s, crop, count, b);
  const components = { ...s.components };
  for (const [k, n] of Object.entries(cost.components)) components[k] -= n;
  const t = s.hometown;
  const readyAt = now + b.hometown.crops[crop].potion.brewHours * HOUR_MS;
  return withTown({ ...s, components }, { stove: { crop, count, readyAt }, herbs: { ...t.herbs, [crop]: t.herbs[crop] - cost.herbs } });
}

// ---- Collecting ----

/**
 * Bring in ripe crops and finished potions (on every app open). If the clock
 * was set back, no wait is longer than the crop's or brew's full time from
 * now. Returns the same state when nothing changes.
 */
export function collectTown(s: GameState, now: number, b: Balance = DEFAULT_BALANCE): GameState {
  const t = s.hometown;
  const herbs = { ...t.herbs };
  const potions = { ...t.potions };
  let changed = false;
  const plots = t.plots.map((p) => {
    if (p.crop === null || p.readyAt === null) return p;
    const crop = b.hometown.crops[p.crop];
    const readyAt = Math.min(p.readyAt, now + crop.growHours * HOUR_MS);
    if (readyAt > now && readyAt === p.readyAt) return p;
    changed = true;
    if (readyAt > now) return { ...p, readyAt };
    herbs[p.crop] += crop.harvest;
    return { ...p, readyAt: null };
  });
  let stove = t.stove;
  if (stove && stove.crop !== null && stove.readyAt !== null) {
    const readyAt = Math.min(stove.readyAt, now + b.hometown.crops[stove.crop].potion.brewHours * HOUR_MS);
    if (readyAt <= now) {
      potions[stove.crop] += stove.count;
      stove = { ...stove, readyAt: null };
      changed = true;
    } else if (readyAt !== stove.readyAt) {
      stove = { ...stove, readyAt };
      changed = true;
    }
  }
  return changed ? withTown(s, { plots, stove, herbs, potions }) : s;
}

/** "Repeat all": replant every empty plot with its last crop, and brew the last potion again, as many as can be paid for. */
export function repeatAll(s: GameState, now: number, b: Balance = DEFAULT_BALANCE): GameState {
  let out = s;
  s.hometown.plots.forEach((p, i) => {
    if (p.crop !== null) out = plant(out, i, p.crop, now, b);
  });
  const last = s.hometown.stove?.crop;
  return last ? brew(out, last, maxBrew(out, last, b), now, b) : out;
}

export const canRepeat = (s: GameState, b: Balance = DEFAULT_BALANCE) => repeatAll(s, 0, b) !== s;

/** Something in town waits for a tap: a building to pay for, an empty plot, or a potion the idle stove could brew. */
export const townWaits = (s: GameState, b: Balance = DEFAULT_BALANCE) =>
  (Object.keys(b.hometown.buildings) as BuildingId[]).some((id) => buildBlock(s, id, b) === null) ||
  s.hometown.plots.some((p) => p.readyAt === null) ||
  cropIds(b).some((c) => maxBrew(s, c, b) > 0);

// ---- Potions ----

export const canDrink = (s: GameState, crop: string, b: Balance = DEFAULT_BALANCE) =>
  (s.hometown.potions[crop] ?? 0) > 0 && s.hometown.active[crop] + b.hometown.potionSteps <= b.hometown.potionStepsMax;

/** Drink a potion: more of the same kind adds steps, not strength. Same state if it can't be drunk. */
export function drink(s: GameState, crop: string, b: Balance = DEFAULT_BALANCE): GameState {
  if (!canDrink(s, crop, b)) return s;
  const t = s.hometown;
  return withTown(s, {
    potions: { ...t.potions, [crop]: t.potions[crop] - 1 },
    active: { ...t.active, [crop]: t.active[crop] + b.hometown.potionSteps },
  });
}

/** Multipliers on the hero's Attack and Speed from the potions running now. */
export function potionBonus(t: Hometown, b: Balance = DEFAULT_BALANCE): { attack: number; speed: number } {
  const out = { attack: 1, speed: 1 };
  for (const [id, { potion }] of Object.entries(b.hometown.crops)) {
    if (t.active[id] > 0) {
      out.attack *= potion.attack;
      out.speed *= potion.speed;
    }
  }
  return out;
}

/** Steps until the next running potion ends (Infinity with none). */
export const nextPotionEnd = (t: Hometown) => Math.min(Infinity, ...Object.values(t.active).filter((n) => n > 0));

/** `steps` walked (at most nextPotionEnd): every running potion has that much less left. */
export function wearOff(t: Hometown, steps: number): Hometown {
  if (nextPotionEnd(t) === Infinity) return t;
  return { ...t, active: Object.fromEntries(Object.entries(t.active).map(([k, n]) => [k, Math.max(0, n - steps)])) };
}

/** What a potion does: "+20% Attack for 2,500 steps". */
export function potionEffect(crop: string, b: Balance = DEFAULT_BALANCE): string {
  const { attack, speed } = b.hometown.crops[crop].potion;
  const parts = [attack !== 1 && `+${Math.round((attack - 1) * 100)}% Attack`, speed !== 1 && `+${Math.round((speed - 1) * 100)}% Speed`];
  return `${parts.filter(Boolean).join(', ')} for ${b.hometown.potionSteps.toLocaleString()} steps`;
}

/** Time left until `readyAt`, to the nearest minute: "1 h 20 min", "5 min", or "ready". */
export function waitLabel(readyAt: number, now: number): string {
  if (readyAt <= now) return 'ready';
  const min = Math.max(1, Math.round((readyAt - now) / 60_000));
  const h = Math.floor(min / 60);
  return [h > 0 && `${h} h`, min % 60 > 0 && `${min % 60} min`].filter(Boolean).join(' ');
}
