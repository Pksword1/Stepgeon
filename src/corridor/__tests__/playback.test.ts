import { applyStepsWithTimeline, initialState, noEquipment, type Segment, type Timeline } from '@/game';

import {
  BLOCKS_PER_STEP,
  EQUIP_SWITCH,
  FIGHT_GAP,
  LIVE_RATES,
  planEnd,
  planLive,
  planReplay,
  playbackMode,
  REPLAY_BUDGET,
  restPose,
  sampleView,
  type Pose,
} from '../playback';

const START: Pose = { cam: 0, floor: 3, gear: noEquipment(), enemy: null, label: null };
const tl = (segments: Segment[], fromFloor = 3, dropped = 0): Timeline => ({ fromFloor, segments, dropped, fromEquipment: null });

const ogreFight = (ticks: number, startTick = 0): Segment => ({
  kind: 'fight',
  floor: 3,
  enemy: 'ogre',
  ticks,
  startTick,
  heroSwing: 1,
  enemySwing: 4,
  outcome: 'ongoing',
});

describe('playbackMode', () => {
  it('replays steps found on open', () => {
    expect(playbackMode('open', 5)).toBe('replay');
  });
  it('plays a short live batch live and a long one as a replay', () => {
    expect(playbackMode('live', 12)).toBe('live');
    expect(playbackMode('live', 30)).toBe('live');
    expect(playbackMode('live', 31)).toBe('replay');
  });
});

describe('live play', () => {
  it('plays 12 walking steps as 12 bobs over about 6 seconds', () => {
    const plan = planLive(tl([{ kind: 'walk', floor: 3, steps: 12, enemyAhead: null, stepsLeft: 0 }]), null, 100, START);
    expect(planEnd(plan) - 100).toBeCloseTo(12 * LIVE_RATES.step);
    // Mid-step the hero is up; on each step boundary the hero is down.
    expect(sampleView(plan, 100 + 0.25, START).heroBob).toBeCloseTo(1);
    expect(sampleView(plan, 100 + 0.5, START).heroBob).toBeCloseTo(0);
    expect(sampleView(plan, 100 + 3, START).cam).toBeCloseTo(6 * BLOCKS_PER_STEP);
    expect(sampleView(plan, 200, START).cam).toBeCloseTo(12 * BLOCKS_PER_STEP);
  });

  it('shows an Ogre hitting on the 4th and 8th of 8 ticks', () => {
    const plan = planLive(tl([ogreFight(8)]), null, 0, START);
    const item = plan.items[0];
    expect(item.kind).toBe('fight');
    if (item.kind !== 'fight') return;
    expect(item.swings.map((s) => s.hero)).toEqual(Array(8).fill(true));
    expect(item.swings.map((s) => s.enemy)).toEqual([false, false, false, true, false, false, false, true]);
    // The hero is hurt during the 4th tick only, not the 3rd.
    expect(sampleView(plan, 3 * 0.5 + 0.3, START).hurt).toBeGreaterThan(0);
    expect(sampleView(plan, 2 * 0.5 + 0.3, START).hurt).toBe(0);
  });

  it('continues a fight from its tick count', () => {
    const plan = planLive(tl([ogreFight(2, 3)]), null, 0, START);
    const item = plan.items[0];
    if (item.kind !== 'fight') throw new Error('expected a fight');
    expect(item.swings.map((s) => s.enemy)).toEqual([true, false]);
  });

  it('queues a new batch after the one still playing', () => {
    const walk = (steps: number): Segment => ({ kind: 'walk', floor: 3, steps, enemyAhead: null, stepsLeft: 0 });
    const first = planLive(tl([walk(10)]), null, 0, START);
    const second = planLive(tl([walk(4)]), first, 2, START);
    expect(planEnd(second)).toBeCloseTo(14 * LIVE_RATES.step);
    expect(second.end.cam).toBeCloseTo(14 * BLOCKS_PER_STEP);
  });
});

describe('replay', () => {
  it('fits a long walk into the budget and ends at the right spot', () => {
    let s = initialState(undefined, 1);
    s = { ...s, floor: 3, deepestFloor: 3, upgrades: { attack: 6, hp: 4, speed: 2 }, hp: 175 };
    const { state, timeline } = applyStepsWithTimeline(s, 6000);
    const plan = planReplay(timeline, restPose(s), 0);
    expect(planEnd(plan)).toBeLessThanOrEqual(REPLAY_BUDGET + 1e-9);
    expect(plan.end.floor).toBe(state.floor);
    expect(sampleView(plan, 1000, restPose(s)).floor).toBe(state.floor);
  });

  it('skips the start with one fade naming the floors', () => {
    const segs: Segment[] = [];
    for (let f = 3; f < 7; f++) {
      segs.push({ kind: 'walk', floor: f, steps: 300, enemyAhead: null, stepsLeft: 0 }, { kind: 'stairs', toFloor: f + 1 });
    }
    segs.push({ kind: 'walk', floor: 7, steps: 200, enemyAhead: 'rat', stepsLeft: 0 });
    const plan = planReplay(tl(segs), START, 0);
    expect(plan.items[0]).toMatchObject({ kind: 'fade' });
    const label = plan.items[0].kind === 'fade' ? plan.items[0].label : '';
    expect(label).toMatch(/^Floor 3 → \d$/);
    expect(sampleView(plan, 0.45, START).label).toBe(label);
    expect(planEnd(plan)).toBeLessThanOrEqual(REPLAY_BUDGET + 1e-9);
  });

  it('keeps the walk up to a fight', () => {
    const segs: Segment[] = [];
    for (let i = 0; i < 6; i++) {
      segs.push(
        { kind: 'walk', floor: 3, steps: 200, enemyAhead: 'goblin', stepsLeft: 0 },
        { kind: 'fight', floor: 3, enemy: 'goblin', ticks: 9, startTick: 0, heroSwing: 1, enemySwing: 2, outcome: 'won' },
      );
    }
    const plan = planReplay(tl(segs), START, 0);
    const kinds = plan.items.map((i) => i.kind);
    expect(kinds[0]).toBe('fade');
    expect(kinds[1]).toBe('walk');
  });

  it('plays a short sync whole, with no fade', () => {
    const plan = planReplay(tl([{ kind: 'walk', floor: 3, steps: 40, enemyAhead: null, stepsLeft: 0 }]), START, 0);
    expect(plan.items.map((i) => i.kind)).toEqual(['walk']);
  });

  it('names a skipped blackout instead of "Floor 4 → 1"', () => {
    const segs: Segment[] = [];
    for (let f = 3; f < 5; f++) {
      segs.push({ kind: 'walk', floor: f, steps: 300, enemyAhead: null, stepsLeft: 0 }, { kind: 'stairs', toFloor: f + 1 });
    }
    segs.push(
      { kind: 'fight', floor: 5, enemy: 'ogre', ticks: 9, startTick: 0, heroSwing: 1, enemySwing: 4, outcome: 'lost' },
      { kind: 'blackout' },
    );
    for (let i = 0; i < 6; i++) segs.push({ kind: 'walk', floor: 1, steps: 300, enemyAhead: null, stepsLeft: 0 });
    const plan = planReplay(tl(segs), START, 0);
    expect(plan.items[0]).toMatchObject({ kind: 'fade', label: 'Blacked out on floor 5' });

    segs.push({ kind: 'stairs', toFloor: 2 });
    for (let i = 0; i < 6; i++) segs.push({ kind: 'walk', floor: 2, steps: 300, enemyAhead: null, stepsLeft: 0 });
    const later = planReplay(tl(segs), START, 0);
    expect(later.items[0]).toMatchObject({ kind: 'fade', label: 'Blacked out on floor 5 · floor 1 → 2' });
  });

  it('shows the enemy\'s line while it walks up, before the fight', () => {
    const plan = planLive(
      tl([
        { kind: 'walk', floor: 3, steps: 10, enemyAhead: 'rat', stepsLeft: 0 },
        { kind: 'fight', floor: 3, enemy: 'rat', ticks: 2, startTick: 0, heroSwing: 1, enemySwing: 1, outcome: 'won' },
      ]),
      null,
      0,
      START,
    );
    expect(sampleView(plan, 0.1, START).label).toBeNull(); // 7.6 blocks away
    expect(sampleView(plan, 4.9, START).label).toBe('Rat · hits every step');
    expect(sampleView(plan, 5.2, START).label).toBe('Rat · hits every step');
  });

  it('shows a blackout and lands on floor 1', () => {
    const plan = planReplay(
      tl([
        { kind: 'fight', floor: 3, enemy: 'ogre', ticks: 3, startTick: 0, heroSwing: 1, enemySwing: 4, outcome: 'lost' },
        { kind: 'blackout' },
      ]),
      START,
      0,
    );
    expect(plan.items.at(-1)).toMatchObject({ kind: 'fade', label: 'Blacked out' });
    expect(plan.end.floor).toBe(1);
  });
});

describe('chests', () => {
  const segs: Segment[] = [
    { kind: 'walk', floor: 3, steps: 4, enemyAhead: 'chest', stepsLeft: 0 },
    { kind: 'chest', floor: 3, gold: 40 },
    { kind: 'walk', floor: 3, steps: 2, enemyAhead: 'goblin', stepsLeft: 3 },
  ];

  it('walks up to the chest, opens it with a line, then walks on', () => {
    const plan = planLive(tl(segs), null, 0, START);
    expect(plan.items.map((i) => i.kind)).toEqual(['walk', 'chest', 'walk']);
    expect(sampleView(plan, 1.9, START)).toMatchObject({ enemy: { type: 'chest' }, label: 'Treasure chest' });
    const opening = sampleView(plan, 2 + LIVE_RATES.chest * 0.5, START);
    expect(opening.label).toBe('Opened a chest · +40 gold');
    expect(opening.enemy?.gone).toBeGreaterThan(0);
    expect(sampleView(plan, planEnd(plan) + 1, START).enemy?.type).toBe('goblin');
  });

  it('fits a chest into a replay', () => {
    const plan = planReplay(tl(segs), START, 0);
    expect(plan.items.some((i) => i.kind === 'chest')).toBe(true);
    expect(planEnd(plan)).toBeLessThanOrEqual(REPLAY_BUDGET);
  });

  it('a saved state at or before a chest faces the chest', () => {
    const s = { ...initialState(), chest: true, distance: 400 }; // floor 1: Rat at 270 beaten, chest at 405, Goblin at 540
    expect(restPose({ ...s, nextEnemy: 1 }).enemy).toMatchObject({ type: 'chest', at: FIGHT_GAP + 5 * BLOCKS_PER_STEP });
    expect(restPose({ ...s, nextEnemy: 1, distance: 405 }).label).toBe('Treasure chest');
    expect(restPose({ ...s, nextEnemy: 1, distance: 406 }).enemy?.type).toBe('goblin');
    expect(restPose({ ...s, nextEnemy: 0, distance: 100 }).enemy?.type).toBe('rat');
  });
});

describe('rest pose', () => {
  it('faces the enemy mid-fight, with its line', () => {
    const s = { ...initialState(), floor: 2, nextEnemy: 0, enemyHp: 5, fightTicks: 1 };
    const pose = restPose(s);
    expect(pose.enemy).toMatchObject({ type: 'goblin', at: FIGHT_GAP });
    expect(pose.label).toBe('Goblin · hits every 2 steps');
    expect(sampleView(null, 0, pose).enemy?.dist).toBeCloseTo(FIGHT_GAP);
  });

  it('places the next enemy by the steps left to it', () => {
    const s = { ...initialState(), distance: 265 }; // floor 1's Rat stands at 270
    expect(restPose(s).enemy).toMatchObject({ type: 'rat', at: FIGHT_GAP + 5 * BLOCKS_PER_STEP });
    expect(restPose(s).label).toBeNull(); // 4.7 blocks away: not close enough for its line yet
    expect(restPose({ ...s, distance: 268 }).label).toBe('Rat · hits every step'); // 2.9 blocks away
  });

  it('shows no enemy once the floor is cleared', () => {
    expect(restPose({ ...initialState(), nextEnemy: 3 }).enemy).toBeNull();
  });
});

describe('gear on the hero', () => {
  const wood = { ...noEquipment(), weapon: 'sword:1' };
  const copper = { ...noEquipment(), weapon: 'sword:2' };
  const walk = (steps: number, floor = 3): Segment => ({ kind: 'walk', floor, steps, enemyAhead: null, stepsLeft: 5 });
  const equip: Segment = { kind: 'equip', item: 'sword:2', equipment: copper };

  it('alternates feet on walking steps', () => {
    const plan = planLive(tl([walk(2)]), null, 100, START);
    expect(sampleView(plan, 100 + 0.25, START).stride).toBeCloseTo(1);
    expect(sampleView(plan, 100 + 0.75, START).stride).toBeCloseTo(-1);
  });

  it('starts in the old gear and changes at the shine, with a line', () => {
    const from = { ...START, gear: wood };
    const plan = planLive(tl([walk(2), equip, walk(2)]), null, 100, from);
    const at = (dt: number) => sampleView(plan, 100 + dt, from);
    expect(at(0.5).gear).toBe(wood);
    expect(at(1 + LIVE_RATES.equip * 0.2).gear).toBe(wood);
    const shining = at(1 + LIVE_RATES.equip * (EQUIP_SWITCH + 0.01));
    expect(shining.gear).toBe(copper);
    expect(shining.shine).toBeGreaterThan(0.95);
    expect(shining.label).toBe('Put on Copper Sword');
    expect(at(1 + LIVE_RATES.equip + 0.5).gear).toBe(copper);
    expect(plan.end.gear).toBe(copper);
  });

  it('a skip fade comes out in the gear worn at that point', () => {
    const from = { ...START, gear: wood };
    const segs: Segment[] = [walk(20), equip];
    for (let i = 0; i < 30; i++) segs.push({ kind: 'stairs', toFloor: 4 + i }, walk(20, 4 + i));
    const plan = planReplay(tl(segs), from, 0);
    expect(plan.items[0].kind).toBe('fade');
    expect(plan.items[0].to.gear).toBe(copper);
    expect(plan.items.some((i) => i.kind === 'equip')).toBe(false);
  });

  it('a capped timeline starts in the gear from its dropped part', () => {
    const from = { ...START, gear: noEquipment() };
    const plan = planReplay({ ...tl([walk(3)], 3, 50), fromEquipment: copper }, from, 0);
    expect(plan.items[0].to.gear).toBe(copper);
  });

  it('at rest wears the saved gear', () => {
    const s = { ...initialState(), equipment: wood };
    expect(restPose(s).gear).toBe(wood);
    expect(sampleView(null, 0, restPose(s)).gear).toBe(wood);
  });
});
