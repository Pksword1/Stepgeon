import { useState } from 'react';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import {
  canBuyPermanent,
  headStartMaxed,
  headStartNames,
  canBuyUpgrade,
  biomeName,
  canPrestige,
  DEFAULT_BALANCE,
  enemyAttack,
  enemyCrit,
  enemyDodge,
  enemyMaxHp,
  enemyPosition,
  chestPosition,
  enemySwing,
  enemyType,
  floorLength,
  formatCompact,
  foundLine,
  gatheredLine,
  reachedBiomeLine,
  logbookBonus,
  logbookLine,
  homestonesLine,
  hometownOpen,
  potionBonus,
  cropIds,
  townWaits,
  setsCompletedLine,
  soldLine,
  gearStats,
  heroAttack,
  heroMaxHp,
  heroSpeed,
  legacyMultipliers,
  nextPermanentCost,
  nextUpgradeCost,
  pendingPrestigePoints,
  prestigeHint,
  prestigeHintLine,
  prestigeHintShort,
  type PrestigeHint,
  PERMANENT_KEYS,
  STAT_KEYS,
  type GameState,
  type PermanentKey,
  type StatKey,
  type WalkReport,
} from '@/game';
import { CorridorView } from '@/corridor';
import { useGame } from '@/hooks/useGame';
import { FakeStepSource } from '@/steps';
import { colors } from '@/theme';

const FAKE_STEP_AMOUNT = 1000;

/** 1.29 → "29%". */
const pct = (growth: number) => `${Math.round((growth - 1) * 100)}%`;

const STAT_INFO: Record<StatKey, { name: string; effect: string }> = {
  attack: { name: 'Attack', effect: `+${pct(DEFAULT_BALANCE.attackGrowth)} damage per swing` },
  hp: { name: 'HP', effect: `+${pct(DEFAULT_BALANCE.hpGrowth)} max HP (and current HP)` },
  speed: { name: 'Speed', effect: `+${pct(DEFAULT_BALANCE.speedGrowth)} distance per step` },
};

const PERMANENT_INFO: Record<PermanentKey, { name: string; effect: string }> = {
  might: { name: 'Might', effect: '+20% Attack, forever' },
  vigor: { name: 'Vigor', effect: '+20% HP, forever' },
  stride: { name: 'Stride', effect: '+10% Speed, forever' },
  greed: { name: 'Greed', effect: '+20% gold, forever' },
  legacy: {
    name: 'Legacy',
    effect: `×${DEFAULT_BALANCE.legacy.attackHpFactor} Attack and HP, ×${DEFAULT_BALANCE.legacy.speedFactor} Speed per level, forever`,
  },
  headStart: { name: 'Head Start', effect: 'Start every run with gear' },
};

/** "1 point", "5 points", "12.3k points". */
const pointsLabel = (n: number) => `${formatCompact(n)} ${n === 1 ? 'point' : 'points'}`;

/** Head Start's row: what every run starts with and what the next level adds. */
function headStartSub(state: GameState): string {
  const { kit, next } = headStartNames(state.prestige.upgrades.headStart);
  const now = kit ? `Every run starts with: ${kit}` : 'Start every run with gear';
  return next ? `${now} · Next: ${next} · ${pointsLabel(nextPermanentCost(state, 'headStart'))}` : `${now} · Maxed`;
}

/** "now ×4.05 / ×1.34" once Legacy has a level. */
function legacyNow(level: number): string {
  if (level === 0) return '';
  const m = legacyMultipliers(level);
  return ` · now ×${m.attackHp.toFixed(2)} / ×${m.speed.toFixed(2)}`;
}

export default function DungeonScreen() {
  const game = useGame();
  const { state, status, source, sync, requestPermission } = game;

  if (!state) {
    return (
      <View style={styles.center}>
        <Text style={styles.muted}>Lighting torches…</Text>
      </View>
    );
  }

  const addFakeSteps = async () => {
    if (source instanceof FakeStepSource) {
      source.addSteps(FAKE_STEP_AMOUNT);
      await sync('open');
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {status === 'unavailable' && (
        <Notice text="Health Connect isn't available on this device. Install or update it to delve with your steps." />
      )}
      {status === 'no-permission' && (
        <Notice text="Stepgeon needs permission to read your steps." action="Grant step access" onPress={requestPermission} />
      )}
      {status === 'error' && <Notice text="Couldn't read your steps. We'll try again next time." />}

      {state.walkReport && <ReportCard report={state.walkReport} hint={prestigeHint(state)} onDismiss={game.dismissReport} />}

      <CorridorView state={state} playback={game.playback} />
      <FloorCard state={state} />
      <HeroCard state={state} />

      <Text style={styles.section}>Upgrades · {state.gold.toLocaleString()} gold</Text>
      {STAT_KEYS.map((stat) => (
        <ShopButton
          key={stat}
          title={`${STAT_INFO[stat].name} · Lv ${state.upgrades[stat]}`}
          sub={`${STAT_INFO[stat].effect} · ${nextUpgradeCost(state, stat).toLocaleString()} gold`}
          enabled={canBuyUpgrade(state, stat)}
          onPress={() => game.buyUpgrade(stat)}
        />
      ))}
      <ShopButton
        title="Spend all gold"
        sub="Buys the cheapest upgrade again and again"
        enabled={STAT_KEYS.some((stat) => canBuyUpgrade(state, stat))}
        onPress={game.spendAllGold}
      />

      <PrestigeSection state={state} onPrestige={game.prestige} onBuy={game.buyPermanent} onBuyMax={game.buyPermanentMax} />

      {source.kind === 'fake' && (
        <Pressable style={[styles.button, styles.devButton]} onPress={addFakeSteps} accessibilityRole="button">
          <Text style={styles.buttonTitle}>+{FAKE_STEP_AMOUNT} fake steps</Text>
          <Text style={styles.buttonSub}>Preview only: no step sensor here</Text>
        </Pressable>
      )}

      <Text style={[styles.muted, styles.footer]}>
        Put your phone away and go for a walk. Every step you take, your hero takes too.
      </Text>
    </ScrollView>
  );
}

function FloorCard({ state }: { state: GameState }) {
  const length = floorLength(state.floor);
  const pct = Math.min(1, state.distance / length);
  const fighting = state.enemyHp !== null;
  // Only look up the enemy while there is one: after the last enemy the spot index is past the line-up.
  const eMax = fighting ? enemyMaxHp(state.floor, state.nextEnemy) : 0;
  const enemiesLeft = DEFAULT_BALANCE.enemyPositions.length - state.nextEnemy;
  const enemyName = enemiesLeft > 0 ? enemyType(state.floor, state.nextEnemy).name : null;
  const nextStop = enemiesLeft > 0 ? enemyPosition(state.floor, state.nextEnemy) : length;
  const chestAt = chestPosition(state.floor);
  const chestNext = state.chest && state.distance <= chestAt && chestAt < nextStop;
  const swing = enemiesLeft > 0 ? enemySwing(state.floor, state.nextEnemy) : 1;
  const dodge = fighting ? enemyDodge(state.floor, state.nextEnemy) : 0;
  const crit = fighting ? enemyCrit(state.floor, state.nextEnemy) : 0;
  return (
    <View style={styles.card}>
      <Text style={styles.label}>
        {biomeName(state.floor)} · Floor {state.floor} · deepest {state.deepestFloor}
      </Text>
      <Text style={styles.big}>{fighting ? 'In a fight!' : 'Walking the corridor'}</Text>
      <View
        style={styles.barTrack}
        accessibilityRole="progressbar"
        accessibilityLabel="Floor progress"
        accessibilityValue={{ min: 0, max: length, now: Math.floor(state.distance) }}
      >
        <View style={[styles.barFill, { width: `${pct * 100}%` }]} />
        {DEFAULT_BALANCE.enemyPositions.map((pos, i) => (
          <View
            key={i}
            style={[
              styles.enemyMarker,
              { left: `${pos * 100}%` },
              i < state.nextEnemy ? styles.enemyBeaten : styles.enemyAhead,
            ]}
          />
        ))}
        {state.chest && (
          <View style={[styles.enemyMarker, styles.chestMarker, { left: `${DEFAULT_BALANCE.gear.chestPosition * 100}%` }]} />
        )}
      </View>
      <Text style={styles.muted}>
        {Math.floor(state.distance)} / {length} to the stairs ·{' '}
        {enemiesLeft === 1 ? '1 enemy left' : `${enemiesLeft} enemies left`}
        {!fighting && chestNext ? ' · next: a treasure chest' : !fighting && enemyName ? ` · next: ${enemyName}` : ''}
      </Text>
      {fighting && (
        <>
          <Text style={styles.text}>
            {enemyName} · {state.enemyHp} / {eMax} HP · hits for {enemyAttack(state.floor, state.nextEnemy)}{' '}
            {swing === 1 ? 'every step' : `every ${swing} steps`}
            {dodge > 0 ? ` · dodges ${Math.round(dodge * 100)}%` : ''}
            {crit > 0 ? ` · crits ${Math.round(crit * 100)}%` : ''}
          </Text>
          <Bar value={state.enemyHp ?? 0} max={eMax} color={colors.danger} label="Enemy HP" />
        </>
      )}
    </View>
  );
}

function HeroCard({ state }: { state: GameState }) {
  const perm = state.prestige.upgrades;
  const maxHp = heroMaxHp(state.upgrades, perm);
  const g = gearStats(state.equipment);
  const potion = potionBonus(state.hometown);
  const running = cropIds().filter((c) => state.hometown.active[c] > 0);
  return (
    <View style={styles.card}>
      <Text style={styles.label}>Hero</Text>
      <Text style={styles.text}>
        HP {state.hp} / {maxHp}
      </Text>
      <Bar value={state.hp} max={maxHp} color={colors.progress} label="Hero HP" />
      <View style={styles.row}>
        <Text style={styles.text}>Attack {heroAttack(state.upgrades, perm, DEFAULT_BALANCE, g.attack, logbookBonus(state.logbook).attack * potion.attack)}</Text>
        <Text style={styles.text}>Speed {heroSpeed(state.upgrades, perm, DEFAULT_BALANCE, g.speed * potion.speed).toFixed(2)}</Text>
        <Text style={[styles.text, { color: colors.gold }]}>{state.gold.toLocaleString()} gold</Text>
      </View>
      <View style={styles.row}>
        <Text style={styles.text}>Armor {g.armor}</Text>
        <Text style={styles.text}>Dodge {Math.round(g.dodge * 100)}%</Text>
        <Text style={styles.text}>Crit {Math.round(g.crit * 100)}%</Text>
      </View>
      {running.map((c) => (
        <Text key={c} style={[styles.text, { color: colors.progress }]}>
          {DEFAULT_BALANCE.hometown.crops[c].name} potion · {state.hometown.active[c].toLocaleString()} steps left
        </Text>
      ))}
      <Text style={styles.muted}>
        Swings {g.swing === 1 ? 'every step' : `every ${g.swing} steps`}. HP does not heal. A blackout sends you back to
        floor 1 with your gold and gear.
      </Text>
      <Pressable style={[styles.button, styles.devButton]} onPress={() => router.push('/gear')} accessibilityRole="button">
        <Text style={styles.buttonTitle}>Gear{state.bag.length > 0 ? ` · ${state.bag.length} in the bag` : ''}</Text>
      </Pressable>
      <Pressable style={[styles.button, styles.devButton]} onPress={() => router.push('/logbook')} accessibilityRole="button">
        <Text style={styles.buttonTitle}>
          Logbook · {state.logbook.creatures.length + state.logbook.places.length + state.logbook.items.length} entries
        </Text>
      </Pressable>
      {hometownOpen(state) && (
        <Pressable
          style={[styles.button, styles.devButton, townWaits(state) && styles.buttonHighlight]}
          onPress={() => router.push('/hometown')}
          accessibilityRole="button"
        >
          <Text style={styles.buttonTitle}>
            Hometown · {state.hometown.homestones.toLocaleString()} Homestone{state.hometown.homestones === 1 ? '' : 's'}
          </Text>
          {townWaits(state) && <Text style={styles.buttonSub}>Something to do in town</Text>}
        </Pressable>
      )}
    </View>
  );
}

function PrestigeSection({
  state,
  onPrestige,
  onBuy,
  onBuyMax,
}: {
  state: GameState;
  onPrestige: () => void;
  onBuy: (key: PermanentKey) => void;
  onBuyMax: (key: PermanentKey) => void;
}) {
  const [confirming, setConfirming] = useState(false);
  const unlocked = canPrestige(state);
  const hint = prestigeHint(state);
  const showShop = state.prestige.count > 0 || state.prestige.points > 0;
  if (!unlocked && !showShop) {
    return (
      <Text style={[styles.muted, styles.footer]}>
        Reach floor {DEFAULT_BALANCE.prestigeUnlockFloor} to unlock prestige.
      </Text>
    );
  }
  return (
    <>
      <Text style={styles.section}>Prestige · {pointsLabel(state.prestige.points)}</Text>
      {unlocked && (
        <ShopButton
          title={confirming ? 'Tap again to confirm' : `Return to the surface · +${pointsLabel(pendingPrestigePoints(state))}`}
          sub={
            (hint ? `${prestigeHintShort(hint)}. ` : '') +
            (state.prestige.upgrades.headStart > 0
              ? 'Resets floor, gold, upgrades and gear. Permanent upgrades, your Head Start kit, logbook and Hometown stay.'
              : 'Resets floor, gold, upgrades and gear. Permanent upgrades, logbook and Hometown stay.')
          }
          highlight={hint !== null}
          enabled
          onPress={() => {
            if (!confirming) return setConfirming(true);
            setConfirming(false);
            onPrestige();
          }}
        />
      )}
      {showShop &&
        PERMANENT_KEYS.map((key) => (
          <ShopButton
            key={key}
            title={`${PERMANENT_INFO[key].name} · Lv ${state.prestige.upgrades[key]}`}
            sub={
              key === 'headStart'
                ? headStartSub(state)
                : `${PERMANENT_INFO[key].effect}${key === 'legacy' ? legacyNow(state.prestige.upgrades.legacy) : ''} · ${pointsLabel(nextPermanentCost(state, key))}`
            }
            enabled={canBuyPermanent(state, key)}
            onPress={() => onBuy(key)}
            onMax={key === 'headStart' && headStartMaxed(state) ? undefined : () => onBuyMax(key)}
          />
        ))}
    </>
  );
}

/** "8:10" today, "Fri 8:10" earlier in the week, "12 Dec 8:10" before that. */
function formatSince(iso: string, now = new Date()): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const time = d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  const days = (now.getTime() - d.getTime()) / 86_400_000;
  if (d.toDateString() === now.toDateString()) return time;
  if (days < 6) return `${d.toLocaleDateString(undefined, { weekday: 'short' })} ${time}`;
  return `${d.toLocaleDateString(undefined, { day: 'numeric', month: 'short' })} ${time}`;
}

function ReportCard({ report, hint, onDismiss }: { report: WalkReport; hint: PrestigeHint | null; onDismiss: () => void }) {
  const lines = [
    `${report.steps.toLocaleString()} steps`,
    report.floorsCleared > 0
      ? `Cleared ${report.floorsCleared} floor${report.floorsCleared === 1 ? '' : 's'}, reaching floor ${report.deepestFloor}`
      : 'Pressed on along the corridor',
    report.enemiesDefeated > 0 && `Defeated ${report.enemiesDefeated} enem${report.enemiesDefeated === 1 ? 'y' : 'ies'}`,
    foundLine(report.itemsFound),
    report.chestsOpened > 0 && `Opened ${report.chestsOpened} chest${report.chestsOpened === 1 ? '' : 's'}`,
    soldLine(report.itemsSold, report.saleGold),
    gatheredLine(report.componentsGained),
    setsCompletedLine(report.setsCompleted),
    reachedBiomeLine(report),
    logbookLine(report.logbookWritten),
    homestonesLine(report.homestonesEarned),
    report.blackouts > 0 && `Blacked out ${report.blackouts === 1 ? 'once' : `${report.blackouts} times`}`,
  ].filter(Boolean) as string[];
  return (
    <View style={[styles.card, styles.reportCard]}>
      <Text style={styles.label}>While you walked… · since {formatSince(report.since)}</Text>
      {lines.map((l) => (
        <Text key={l} style={styles.reportLine}>
          {l}
        </Text>
      ))}
      {report.goldEarned > 0 && (
        <Text style={[styles.reportLine, { color: colors.gold }]}>+{report.goldEarned.toLocaleString()} gold</Text>
      )}
      <Text style={styles.muted}>Now on floor {report.toFloor}</Text>
      {hint && <Text style={[styles.reportLine, { color: colors.gold }]}>{prestigeHintLine(hint)}</Text>}
      <Pressable style={styles.dismiss} onPress={onDismiss} accessibilityRole="button">
        <Text style={styles.dismissText}>Got it</Text>
      </Pressable>
    </View>
  );
}

function Bar({ value, max, color, label }: { value: number; max: number; color: string; label: string }) {
  const pct = max > 0 ? Math.min(1, value / max) : 0;
  return (
    <View
      style={styles.barTrack}
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max, now: value }}
    >
      <View style={[styles.barFill, { width: `${pct * 100}%`, backgroundColor: color }]} />
    </View>
  );
}

function ShopButton({
  title,
  sub,
  enabled,
  onPress,
  onMax,
  highlight = false,
}: {
  title: string;
  sub: string;
  enabled: boolean;
  onPress: () => void;
  /** Adds a "Max" button beside it (same enabled state). */
  onMax?: () => void;
  /** Gold border: the game suggests this now. */
  highlight?: boolean;
}) {
  const main = (
    <Pressable
      style={[styles.button, onMax && styles.grow, !enabled && styles.buttonDisabled, highlight && styles.buttonHighlight]}
      onPress={onPress}
      disabled={!enabled}
      accessibilityRole="button"
    >
      <Text style={styles.buttonTitle}>{title}</Text>
      <Text style={styles.buttonSub}>{sub}</Text>
    </Pressable>
  );
  if (!onMax) return main;
  return (
    <View style={styles.shopRow}>
      {main}
      <Pressable
        style={[styles.button, styles.maxButton, !enabled && styles.buttonDisabled]}
        onPress={onMax}
        disabled={!enabled}
        accessibilityRole="button"
        accessibilityLabel={`Max ${title}`}
      >
        <Text style={styles.buttonTitle}>Max</Text>
      </Pressable>
    </View>
  );
}

function Notice({ text, action, onPress }: { text: string; action?: string; onPress?: () => void }) {
  return (
    <View style={[styles.card, styles.notice]}>
      <Text style={styles.text}>{text}</Text>
      {action && onPress && (
        <Pressable style={styles.button} onPress={onPress} accessibilityRole="button">
          <Text style={styles.buttonTitle}>{action}</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12, backgroundColor: colors.bg, flexGrow: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg },
  card: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    gap: 6,
  },
  reportCard: { borderColor: colors.accent },
  dismiss: {
    alignSelf: 'flex-end',
    borderColor: colors.accent,
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 18,
    marginTop: 4,
  },
  dismissText: { color: colors.text, fontSize: 15, fontWeight: '600' },
  notice: { borderColor: colors.gold, gap: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  label: { color: colors.muted, fontSize: 13, textTransform: 'uppercase', letterSpacing: 1 },
  section: { color: colors.muted, fontSize: 13, textTransform: 'uppercase', letterSpacing: 1, marginTop: 8 },
  big: { color: colors.text, fontSize: 26, fontWeight: '700' },
  text: { color: colors.text, fontSize: 15 },
  muted: { color: colors.muted, fontSize: 14 },
  reportLine: { color: colors.text, fontSize: 17 },
  barTrack: { height: 10, backgroundColor: colors.bg, borderRadius: 5, overflow: 'hidden', marginVertical: 4 },
  barFill: { height: '100%', backgroundColor: colors.progress },
  enemyMarker: { position: 'absolute', top: 0, width: 4, height: '100%', marginLeft: -2 },
  enemyAhead: { backgroundColor: colors.danger },
  enemyBeaten: { backgroundColor: colors.muted },
  chestMarker: { backgroundColor: colors.gold },
  button: { backgroundColor: colors.accent, borderRadius: 12, padding: 14, alignItems: 'center', gap: 2 },
  buttonDisabled: { backgroundColor: colors.disabled },
  buttonHighlight: { borderColor: colors.gold, borderWidth: 2 },
  shopRow: { flexDirection: 'row', gap: 8, alignItems: 'stretch' },
  grow: { flex: 1 },
  maxButton: { justifyContent: 'center', paddingHorizontal: 16 },
  devButton: { backgroundColor: colors.border },
  buttonTitle: { color: colors.text, fontSize: 16, fontWeight: '600' },
  buttonSub: { color: colors.text, fontSize: 13, opacity: 0.8 },
  footer: { textAlign: 'center', marginTop: 8 },
});
