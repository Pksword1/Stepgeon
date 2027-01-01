/**
 * Turns a delve timeline into something the corridor can draw: a plan of
 * timed items, and the view at any moment of it. Pure (no React, no Skia),
 * so it is unit-tested. Times are in seconds on any clock the caller picks.
 *
 * The plan only pictures what the delve already decided: it never changes
 * game state, and dropping it loses nothing.
 */
import {
  CHEST,
  chestPosition,
  DEFAULT_BALANCE,
  enemyPosition,
  enemyTypeId,
  gearStats,
  getItem,
  heroSpeed,
  potionBonus,
  type Balance,
  type Equipment,
  type GameState,
  type Segment,
  type Timeline,
} from '@/game';

export type PlaybackMode = 'live' | 'replay';

/** How fast each kind of segment plays. */
export interface Rates {
  /** Seconds per walking step and per combat tick. */
  step: number;
  tick: number;
  /** Most bobs shown for one stretch of walking and swings for one fight. */
  maxSteps: number;
  maxTicks: number;
  stairs: number;
  blackout: number;
  /** Opening a chest. */
  chest: number;
  /** Putting on a found item. */
  equip: number;
}

export const LIVE_RATES: Rates = { step: 0.5, tick: 0.5, maxSteps: Infinity, maxTicks: Infinity, stairs: 1.2, blackout: 1.6, chest: 1.4, equip: 1.0 };
export const REPLAY_RATES: Rates = { step: 0.13, tick: 0.2, maxSteps: 8, maxTicks: 5, stairs: 0.7, blackout: 1.1, chest: 0.7, equip: 0.7 };
/** A replay never runs longer than this (seconds). */
export const REPLAY_BUDGET = 6;
/** A live batch that would take longer than this is replayed instead. */
export const LIVE_LIMIT = 15;
/** The fade that stands in for the skipped start of a long replay. */
export const SKIP_DURATION = 0.9;
/** Corridor blocks walked per shown step, and how far in front of the hero a blocking enemy stands. */
export const BLOCKS_PER_STEP = 0.6;
export const FIGHT_GAP = 1.7;
/** The enemy's line shows once it is this close (blocks), so it is up before the fight starts. */
export const LABEL_DISTANCE = 4;
/** Point of a gear change (0..1) where the hero switches into the new gear, at the height of the shine. */
export const EQUIP_SWITCH = 0.35;
/** A defeated enemy fades out over this many ticks' worth of time. */
const DEFEAT_TICKS = 1.2;

export interface EnemySpot {
  type: string;
  /** Corridor position (blocks) where it stands. */
  at: number;
  /** Its overlay line ("Goblin · hits every 2 steps"), shown once it is close. */
  label: string;
}

/** Where things stand: the camera's position along the corridor, the floor, and the enemy ahead. */
export interface Pose {
  cam: number;
  floor: number;
  enemy: EnemySpot | null;
  /** The overlay line while standing still (a fight's enemy and swing), or null. */
  label: string | null;
  /** What the hero wears. */
  gear: Equipment;
}

/** One tick of a shown fight: who swings. */
export interface Swing {
  hero: boolean;
  enemy: boolean;
}

export type PlanItem =
  | { kind: 'walk'; start: number; dur: number; shown: number; from: Pose; to: Pose }
  | {
      kind: 'fight';
      start: number;
      dur: number;
      swings: Swing[];
      defeated: boolean;
      from: Pose;
      to: Pose;
    }
  | { kind: 'fade'; start: number; dur: number; label: string; from: Pose; to: Pose }
  /** The chest in front of the hero opens and fades; `label` says what it held. */
  | { kind: 'chest'; start: number; dur: number; label: string; from: Pose; to: Pose }
  /** A found item goes on with a shine: `from` wears the old gear, `to` the new. */
  | { kind: 'equip'; start: number; dur: number; label: string; from: Pose; to: Pose };

export interface Plan {
  mode: PlaybackMode;
  items: PlanItem[];
  /** Pose once everything has played. */
  end: Pose;
}

/** What the corridor draws at one moment. */
export interface View {
  cam: number;
  floor: number;
  /** 0..1: height of the hero's step bob. */
  heroBob: number;
  /** -1..1: which foot is lifted (left below 0, right above), so steps alternate feet. */
  stride: number;
  /** Small vertical camera shake in pixels (bob and hits). */
  shake: number;
  /** 0..1: the hero's swing. */
  lunge: number;
  /** 0..1: red tint when the hero is hit. */
  hurt: number;
  /** 0..1: black over the whole view. */
  fade: number;
  /** What the hero wears now. */
  gear: Equipment;
  /** 0..1: the shine of gear going on. */
  shine: number;
  /** What stands ahead: an enemy type, or 'chest'. */
  enemy: { type: string; dist: number; flash: number; gone: number } | null;
  label: string | null;
  mode: PlaybackMode | null;
}

const enemyName = (type: string, b: Balance) => b.enemyTypes[type]?.name ?? type;

export function fightLabel(type: string, swing: number, b: Balance = DEFAULT_BALANCE): string {
  return `${enemyName(type, b)} · hits ${swing === 1 ? 'every step' : `every ${swing} steps`}`;
}

const typeSwing = (type: string, b: Balance) => Math.max(1, Math.round(b.enemyTypes[type]?.swing ?? 1));
export const CHEST_LABEL = 'Treasure chest';
const spot = (type: string, at: number, b: Balance): EnemySpot => ({
  type,
  at,
  label: type === CHEST ? CHEST_LABEL : fightLabel(type, typeSwing(type, b), b),
});

/** The pose that matches a saved state: walking toward the next enemy or a chest, facing an enemy in a fight, or heading for the stairs. */
export function restPose(state: GameState, cam = 0, b: Balance = DEFAULT_BALANCE): Pose {
  const base = { cam, floor: state.floor, gear: state.equipment };
  const enemyAhead = state.nextEnemy < b.enemyPositions.length;
  const chestAt = chestPosition(state.floor, b);
  const chestNext =
    state.enemyHp === null && state.chest && state.distance <= chestAt && (!enemyAhead || chestAt < enemyPosition(state.floor, state.nextEnemy, b));
  if (!enemyAhead && !chestNext) return { ...base, enemy: null, label: null };
  const type = chestNext ? CHEST : enemyTypeId(state.floor, state.nextEnemy, b);
  if (state.enemyHp !== null) {
    const enemy = spot(type, cam + FIGHT_GAP, b);
    return { ...base, enemy, label: enemy.label };
  }
  const speed = heroSpeed(state.upgrades, state.prestige.upgrades, b, gearStats(state.equipment, b).speed * potionBonus(state.hometown, b).speed);
  const target = chestNext ? chestAt : enemyPosition(state.floor, state.nextEnemy, b);
  const steps = Math.max(0, Math.ceil((target - state.distance) / speed - 1e-9));
  const enemy = spot(type, cam + FIGHT_GAP + steps * BLOCKS_PER_STEP, b);
  return { ...base, enemy, label: enemy.at - cam < LABEL_DISTANCE ? enemy.label : null };
}

/** Live or replay for a sync's steps: steps found on open or return are replayed, and so is a live batch too long to watch. */
export function playbackMode(reason: 'open' | 'live', steps: number): PlaybackMode {
  if (reason !== 'live') return 'replay';
  return steps * LIVE_RATES.step > LIVE_LIMIT ? 'replay' : 'live';
}

/** Lay segments out one after another from `from`, starting at time `t0`. */
function layOut(segments: readonly Segment[], from: Pose, t0: number, r: Rates, b: Balance): { items: PlanItem[]; end: Pose } {
  const items: PlanItem[] = [];
  let pose = from;
  let t = t0;
  for (const s of segments) {
    let item: PlanItem;
    if (s.kind === 'walk') {
      const shown = Math.min(s.steps, r.maxSteps);
      const cam = pose.cam + shown * BLOCKS_PER_STEP;
      const enemy = s.enemyAhead ? spot(s.enemyAhead, cam + FIGHT_GAP + s.stepsLeft * BLOCKS_PER_STEP, b) : null;
      item = { kind: 'walk', start: t, dur: shown * r.step, shown, from: pose, to: { ...pose, cam, floor: s.floor, enemy, label: null } };
    } else if (s.kind === 'fight') {
      const shown = Math.min(s.ticks, r.maxTicks);
      const swings: Swing[] = [];
      for (let i = 0; i < shown; i++) {
        // Show the last ticks of a shortened fight, so its outcome lines up; tick numbers count from the fight's start.
        const tick = s.startTick + s.ticks - shown + i + 1;
        swings.push({ hero: tick % s.heroSwing === 0, enemy: tick % s.enemySwing === 0 });
      }
      const defeated = s.outcome === 'won' || s.outcome === 'both';
      const enemy = pose.enemy?.type === s.enemy ? pose.enemy : spot(s.enemy, pose.cam + FIGHT_GAP, b);
      const label = fightLabel(s.enemy, s.enemySwing, b);
      const start = { ...pose, floor: s.floor, enemy, label };
      item = {
        kind: 'fight',
        start: t,
        dur: (shown + (defeated ? DEFEAT_TICKS : 0)) * r.tick,
        swings,
        defeated,
        from: start,
        to: defeated ? { ...start, enemy: null, label: null } : start,
      };
    } else if (s.kind === 'chest') {
      const chest = pose.enemy?.type === CHEST ? pose.enemy : spot(CHEST, pose.cam + FIGHT_GAP, b);
      const from = { ...pose, floor: s.floor, enemy: chest, label: chest.label };
      const label = `Opened a chest · +${s.gold.toLocaleString()} gold`;
      item = { kind: 'chest', start: t, dur: r.chest, label, from, to: { ...from, enemy: null, label: null } };
    } else if (s.kind === 'equip') {
      const label = `Put on ${getItem(s.item, b)?.name ?? 'new gear'}`;
      item = { kind: 'equip', start: t, dur: r.equip, label, from: pose, to: { ...pose, gear: s.equipment } };
    } else if (s.kind === 'stairs') {
      const to = { ...pose, floor: s.toFloor, enemy: null, label: null };
      item = { kind: 'fade', start: t, dur: r.stairs, label: `Floor ${s.toFloor}`, from: pose, to };
    } else {
      const to = { ...pose, floor: 1, enemy: null, label: null };
      item = { kind: 'fade', start: t, dur: r.blackout, label: 'Blacked out', from: pose, to };
    }
    items.push(item);
    t += item.dur;
    pose = item.to;
  }
  return { items, end: pose };
}

/** Floor at the start of each segment, given the floor the timeline started on. */
function floorsAt(timeline: Timeline): number[] {
  let floor = timeline.fromFloor;
  return timeline.segments.map((s) => {
    if (s.kind === 'walk' || s.kind === 'fight' || s.kind === 'chest') floor = s.floor;
    const at = floor;
    if (s.kind === 'stairs') floor = s.toFloor;
    if (s.kind === 'blackout') floor = 1;
    return at;
  });
}

const segmentTime = (s: Segment, r: Rates) => {
  if (s.kind === 'walk') return Math.min(s.steps, r.maxSteps) * r.step;
  if (s.kind === 'fight') {
    const defeated = s.outcome === 'won' || s.outcome === 'both';
    return (Math.min(s.ticks, r.maxTicks) + (defeated ? DEFEAT_TICKS : 0)) * r.tick;
  }
  if (s.kind === 'chest') return r.chest;
  if (s.kind === 'equip') return r.equip;
  return s.kind === 'stairs' ? r.stairs : r.blackout;
};

/**
 * A replay of a whole sync, from `from` at time `t0`, in at most REPLAY_BUDGET
 * seconds: the newest segments that fit (always with the walk up to a fight
 * shown), and one fade naming the floors skipped for the rest.
 */
export function planReplay(timeline: Timeline, from: Pose, t0: number, b: Balance = DEFAULT_BALANCE): Plan {
  const r = REPLAY_RATES;
  const segs = timeline.segments;
  let first = segs.length;
  let total = 0;
  while (first > 0) {
    const d = segmentTime(segs[first - 1], r);
    if (total + d + (first - 1 > 0 || timeline.dropped > 0 ? SKIP_DURATION : 0) > REPLAY_BUDGET) break;
    total += d;
    first--;
  }
  if (first < segs.length && first > 0 && segs[first].kind === 'fight' && segs[first - 1].kind === 'walk') first--;
  if (first === segs.length && first > 0) first--; // always show at least the last segment
  const skipped = first > 0 || timeline.dropped > 0;
  if (!skipped) {
    const laid = layOut(segs, from, t0, r, b);
    return { mode: 'replay', ...laid };
  }
  const floors = floorsAt(timeline);
  const toFloor = floors[first];
  const label = skipLabel(timeline, floors, first, toFloor);
  const afterSkip: Pose = { cam: from.cam, floor: toFloor, gear: gearAt(timeline, from.gear, first), enemy: null, label: null };
  const fade: PlanItem = { kind: 'fade', start: t0, dur: SKIP_DURATION, label, from, to: afterSkip };
  const laid = layOut(segs.slice(first), afterSkip, t0 + SKIP_DURATION, r, b);
  return { mode: 'replay', items: [fade, ...laid.items], end: laid.end };
}

/** The gear worn at the start of segment `index`: the last gear change before it, else what was worn at the start. */
function gearAt(timeline: Timeline, start: Equipment, index: number): Equipment {
  let gear = timeline.fromEquipment ?? start;
  for (let i = 0; i < index; i++) {
    const s = timeline.segments[i];
    if (s.kind === 'equip') gear = s.equipment;
  }
  return gear;
}

/**
 * The fade over the skipped start of a replay: the floors it covers, and a
 * blackout in it named as one (never "Floor 4 → 1", which reads as walking
 * back up).
 */
function skipLabel(timeline: Timeline, floors: number[], first: number, toFloor: number): string {
  let lastBlackout = -1;
  for (let i = 0; i < first; i++) if (timeline.segments[i].kind === 'blackout') lastBlackout = i;
  if (lastBlackout < 0) {
    return timeline.fromFloor === toFloor ? `Floor ${toFloor}` : `Floor ${timeline.fromFloor} → ${toFloor}`;
  }
  const where = `Blacked out on floor ${floors[lastBlackout]}`;
  return toFloor === 1 ? where : `${where} · floor 1 → ${toFloor}`;
}

/** Live play: the segments at walking pace, queued after whatever is still playing in `plan`. */
export function planLive(timeline: Timeline, plan: Plan | null, now: number, from: Pose, b: Balance = DEFAULT_BALANCE): Plan {
  const playing = plan && planEnd(plan) > now ? plan : null;
  const start = playing ? planEnd(playing) : now;
  const laid = layOut(timeline.segments, playing ? playing.end : from, start, LIVE_RATES, b);
  const kept = playing ? playing.items.filter((i) => i.start + i.dur > now) : [];
  return { mode: playing?.mode === 'replay' ? 'replay' : 'live', items: [...kept, ...laid.items], end: laid.end };
}

export function planEnd(plan: Plan): number {
  const last = plan.items.at(-1);
  return last ? last.start + last.dur : -Infinity;
}

const still = (pose: Pose, mode: PlaybackMode | null): View => ({
  cam: pose.cam,
  floor: pose.floor,
  heroBob: 0,
  stride: 0,
  shake: 0,
  lunge: 0,
  hurt: 0,
  fade: 0,
  gear: pose.gear,
  shine: 0,
  enemy: pose.enemy ? { type: pose.enemy.type, dist: pose.enemy.at - pose.cam, flash: 0, gone: 0 } : null,
  label: pose.label,
  mode,
});

/** The view at time `t`. Before or between items it holds the last pose; after the plan, `rest` (or the plan's end). */
export function sampleView(plan: Plan | null, t: number, rest: Pose): View {
  if (!plan || plan.items.length === 0 || t >= planEnd(plan)) return still(plan && plan.items.length ? plan.end : rest, null);
  let item: PlanItem | undefined;
  let before: Pose = plan.items[0].from;
  for (const it of plan.items) {
    if (t < it.start) break;
    if (t < it.start + it.dur) {
      item = it;
      break;
    }
    before = it.to;
  }
  if (!item) return still(before, plan.mode);
  const p = item.dur > 0 ? (t - item.start) / item.dur : 1;
  const v = still(item.from, plan.mode);

  if (item.kind === 'walk') {
    const x = p * item.shown;
    const phase = x % 1;
    const bob = Math.sin(Math.PI * phase);
    v.cam = item.from.cam + x * BLOCKS_PER_STEP;
    v.heroBob = bob;
    v.stride = Math.floor(x) % 2 === 0 ? bob : -bob;
    v.shake = -bob * 3;
    v.floor = item.to.floor;
    const e = item.to.enemy;
    v.enemy = e ? { type: e.type, dist: e.at - v.cam, flash: 0, gone: 0 } : null;
    v.label = e && e.at - v.cam < LABEL_DISTANCE ? e.label : null;
    return v;
  }

  if (item.kind === 'fight') {
    const n = item.swings.length;
    const x = p * (n + (item.defeated ? DEFEAT_TICKS : 0));
    const i = Math.floor(x);
    const phase = x - i;
    if (i < n && v.enemy) {
      const s = item.swings[i];
      // Hero swings in the first third of the tick, the enemy's blow lands in the second half.
      if (s.hero && phase < 0.35) v.lunge = Math.sin((Math.PI * phase) / 0.35);
      if (s.hero && phase > 0.15 && phase < 0.4) v.enemy.flash = 0.6;
      if (s.enemy && phase > 0.5 && phase < 0.8) {
        v.hurt = 0.5;
        v.shake = 4 * Math.sin(phase * 40);
      }
    } else if (v.enemy) {
      v.enemy.gone = Math.min(1, (x - n) / DEFEAT_TICKS);
    }
    return v;
  }

  if (item.kind === 'equip') {
    v.shine = p < EQUIP_SWITCH ? p / EQUIP_SWITCH : (1 - p) / (1 - EQUIP_SWITCH);
    if (p >= EQUIP_SWITCH) v.gear = item.to.gear;
    v.label = item.label;
    return v;
  }

  if (item.kind === 'chest') {
    // The lid flies open in the first third, then the chest fades away under the label.
    if (v.enemy) {
      v.enemy.flash = p < 0.35 ? 0.5 * Math.sin((Math.PI * p) / 0.35) : 0;
      v.enemy.gone = Math.max(0, (p - 0.2) / 0.8);
    }
    v.label = item.label;
    return v;
  }

  // Fade: to black, switch pose at the darkest point, back.
  v.fade = Math.sin(Math.PI * p);
  const after = p >= 0.5 ? item.to : item.from;
  return { ...still(after, plan.mode), fade: v.fade, label: item.label };
}
