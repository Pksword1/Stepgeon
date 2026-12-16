import { Canvas, createPicture, Picture } from '@shopify/react-native-skia';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, type LayoutChangeEvent } from 'react-native';
import { useSharedValue } from 'react-native-reanimated';

import { biomeName, type GameState, type Timeline } from '@/game';
import { colors } from '@/theme';

import { drawCorridor } from './draw';
import {
  planEnd,
  planLive,
  planReplay,
  restPose,
  sampleView,
  type Plan,
  type PlaybackMode,
  type View as CorridorFrame,
} from './playback';

/** A sync's steps to show: `before` is the state the steps started from. */
export interface PlaybackRequest {
  id: number;
  mode: PlaybackMode;
  timeline: Timeline;
  before: GameState;
}

export interface CorridorViewProps {
  state: GameState;
  playback: PlaybackRequest | null;
}

const MAX_HEIGHT = 300;
const now = () => performance.now() / 1000;

interface Overlay {
  floor: number;
  label: string | null;
  mode: PlaybackMode | null;
}

/**
 * The corridor: draws the hero where the saved state says, plays live steps
 * at walking pace and replays synced walks sped up. A tap skips a replay.
 * It only draws; game state is already final when a playback arrives.
 */
export default function CorridorCanvas({ state, playback }: CorridorViewProps) {
  const [width, setWidth] = useState(0);
  const height = Math.round(Math.min(MAX_HEIGHT, width * 0.8));
  const empty = useMemo(() => createPicture(() => {}), []);
  const picture = useSharedValue(empty);
  const plan = useRef<Plan | null>(null);
  const cam = useRef(0);
  const stateRef = useRef(state);
  const lastFrame = useRef<CorridorFrame | null>(null);
  const [overlay, setOverlay] = useState<Overlay>({ floor: state.floor, label: null, mode: null });
  const overlayRef = useRef(overlay);

  // The frame loop runs only while something plays. At rest it draws one still
  // frame and stops, so an open app costs no redraws; kick() restarts it.
  const raf = useRef<number | null>(null);
  const size = useRef({ width, height });
  const kick = useCallback(() => {
    if (raf.current !== null || size.current.width === 0) return;
    const frame = () => {
      const t = now();
      if (plan.current && t >= planEnd(plan.current)) plan.current = null;
      const playing = plan.current !== null;
      const view = sampleView(plan.current, t, restPose(stateRef.current, cam.current));
      lastFrame.current = view;
      const { width: w, height: h } = size.current;
      picture.value = createPicture((canvas) => drawCorridor(canvas, w, h, view, playing ? t : 0), { width: w, height: h });
      const o = overlayRef.current;
      if (o.floor !== view.floor || o.label !== view.label || o.mode !== view.mode) {
        overlayRef.current = { floor: view.floor, label: view.label, mode: view.mode };
        setOverlay(overlayRef.current);
      }
      raf.current = playing ? requestAnimationFrame(frame) : null;
    };
    raf.current = requestAnimationFrame(frame);
  }, [picture]);

  useEffect(() => {
    size.current = { width, height };
    kick();
  }, [width, height, kick]);

  useEffect(() => {
    stateRef.current = state;
    kick();
  }, [state, kick]);

  useEffect(
    () => () => {
      if (raf.current !== null) cancelAnimationFrame(raf.current);
      raf.current = null;
    },
    [],
  );

  // A new batch of steps: replay it, or queue it at walking pace.
  const handled = useRef<number | null>(null);
  useEffect(() => {
    if (!playback || handled.current === playback.id) return;
    handled.current = playback.id;
    if (playback.timeline.segments.length === 0) return;
    const t = now();
    const from = restPose(playback.before, lastFrame.current?.cam ?? cam.current);
    plan.current =
      playback.mode === 'replay'
        ? planReplay(playback.timeline, from, t)
        : planLive(playback.timeline, plan.current, t, from);
    cam.current = plan.current.end.cam;
    kick();
  }, [playback, kick]);

  const onLayout = (e: LayoutChangeEvent) => setWidth(Math.round(e.nativeEvent.layout.width));
  const skip = () => {
    if (plan.current) cam.current = plan.current.end.cam;
    plan.current = null;
    kick();
  };

  return (
    <Pressable
      onLayout={onLayout}
      onPress={skip}
      style={[styles.frame, { height: height || MAX_HEIGHT }]}
      accessibilityRole="image"
      accessibilityLabel={`Corridor view, ${biomeName(overlay.floor)}, floor ${overlay.floor}${overlay.label ? `. ${overlay.label}` : ''}`}
      accessibilityHint={overlay.mode === 'replay' ? 'Tap to skip the replay' : undefined}
    >
      {width > 0 && (
        <Canvas style={{ width, height }}>
          <Picture picture={picture} />
        </Canvas>
      )}
      <Text style={[styles.overlay, styles.floor]}>
        {biomeName(overlay.floor).toUpperCase()} · FLOOR {overlay.floor}
      </Text>
      {overlay.mode === 'replay' && <Text style={[styles.overlay, styles.mode]}>REPLAY · TAP TO SKIP</Text>}
      {overlay.label && <Text style={[styles.overlay, styles.label]}>{overlay.label}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  frame: {
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: '#07050b',
  },
  overlay: {
    position: 'absolute',
    color: colors.text,
    fontWeight: '700',
    textShadowColor: '#000',
    textShadowRadius: 4,
    textShadowOffset: { width: 0, height: 1 },
  },
  floor: { top: 10, left: 12, fontSize: 12, letterSpacing: 1 },
  mode: { top: 10, right: 12, fontSize: 12, color: colors.gold },
  label: { top: 40, left: 0, right: 0, textAlign: 'center', fontSize: 17 },
});
