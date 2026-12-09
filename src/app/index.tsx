import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import {
  BOOTS_BONUS_PER_LEVEL,
  canBuyBoots,
  floorCost,
  nextBootsCost,
  type DelveReport,
} from '@/game';
import { useGame } from '@/hooks/useGame';
import { FakeStepSource } from '@/steps';
import { colors } from '@/theme';

const FAKE_STEP_AMOUNT = 1000;

export default function DungeonScreen() {
  const { state, lastReport, status, source, sync, buyBoots, requestPermission } = useGame();

  if (!state) {
    return (
      <View style={styles.center}>
        <Text style={styles.muted}>Lighting torches…</Text>
      </View>
    );
  }

  const cost = floorCost(state.floor);
  const pct = Math.min(1, state.floorProgress / cost);
  const bootsCost = nextBootsCost(state);
  const affordable = canBuyBoots(state);

  const addFakeSteps = async () => {
    if (source instanceof FakeStepSource) {
      source.addSteps(FAKE_STEP_AMOUNT);
      await sync();
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {status === 'unavailable' && (
        <Notice text="Health Connect isn't available on this device. Install or update it to delve with your steps." />
      )}
      {status === 'no-permission' && (
        <Notice
          text="Stepgeon needs permission to read your steps."
          action="Grant step access"
          onPress={requestPermission}
        />
      )}
      {status === 'error' && <Notice text="Couldn't read your steps. We'll try again next time." />}

      {lastReport && <ReportCard report={lastReport} />}

      <View style={styles.card}>
        <Text style={styles.label}>Current depth</Text>
        <Text style={styles.big}>Floor {state.floor}</Text>
        <View style={styles.barTrack} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: cost, now: state.floorProgress }}>
          <View style={[styles.barFill, { width: `${pct * 100}%` }]} />
        </View>
        <Text style={styles.muted}>
          {state.floorProgress} / {cost} to the next stairway
        </Text>
      </View>

      <View style={styles.row}>
        <Stat label="Gold" value={state.gold} color={colors.gold} />
        <Stat label="Lifetime steps" value={state.totalSteps} />
      </View>

      <Pressable
        style={[styles.button, !affordable && styles.buttonDisabled]}
        onPress={buyBoots}
        disabled={!affordable}
        accessibilityRole="button"
      >
        <Text style={styles.buttonTitle}>Boots of Striding · Lv {state.upgrades.boots}</Text>
        <Text style={styles.buttonSub}>
          +{BOOTS_BONUS_PER_LEVEL * 100}% step power · {bootsCost} gold
        </Text>
      </Pressable>

      {source.kind === 'fake' && (
        <Pressable style={[styles.button, styles.devButton]} onPress={addFakeSteps} accessibilityRole="button">
          <Text style={styles.buttonTitle}>+{FAKE_STEP_AMOUNT} fake steps</Text>
          <Text style={styles.buttonSub}>Preview only: no step sensor here</Text>
        </Pressable>
      )}

      <Text style={[styles.muted, styles.footer]}>
        Put your phone away and go for a walk. Your hero delves while you do.
      </Text>
    </ScrollView>
  );
}

function ReportCard({ report }: { report: DelveReport }) {
  return (
    <View style={[styles.card, styles.reportCard]}>
      <Text style={styles.label}>While you walked…</Text>
      <Text style={styles.reportLine}>{report.steps.toLocaleString()} steps</Text>
      <Text style={styles.reportLine}>
        {report.floorsCleared > 0
          ? `Cleared ${report.floorsCleared} floor${report.floorsCleared === 1 ? '' : 's'} (${report.fromFloor} → ${report.toFloor})`
          : 'Pressed deeper into the floor'}
      </Text>
      {report.goldEarned > 0 && <Text style={[styles.reportLine, { color: colors.gold }]}>+{report.goldEarned} gold</Text>}
    </View>
  );
}

function Stat({ label, value, color = colors.text }: { label: string; value: number; color?: string }) {
  return (
    <View style={[styles.card, styles.stat]}>
      <Text style={styles.label}>{label}</Text>
      <Text style={[styles.statValue, { color }]}>{value.toLocaleString()}</Text>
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
  notice: { borderColor: colors.gold, gap: 10 },
  row: { flexDirection: 'row', gap: 12 },
  stat: { flex: 1 },
  label: { color: colors.muted, fontSize: 13, textTransform: 'uppercase', letterSpacing: 1 },
  big: { color: colors.text, fontSize: 32, fontWeight: '700' },
  text: { color: colors.text, fontSize: 15 },
  muted: { color: colors.muted, fontSize: 14 },
  statValue: { fontSize: 24, fontWeight: '700' },
  reportLine: { color: colors.text, fontSize: 17 },
  barTrack: { height: 10, backgroundColor: colors.bg, borderRadius: 5, overflow: 'hidden', marginVertical: 4 },
  barFill: { height: '100%', backgroundColor: colors.progress },
  button: { backgroundColor: colors.accent, borderRadius: 12, padding: 14, alignItems: 'center', gap: 2 },
  buttonDisabled: { backgroundColor: colors.disabled },
  devButton: { backgroundColor: colors.border },
  buttonTitle: { color: colors.text, fontSize: 16, fontWeight: '600' },
  buttonSub: { color: colors.text, fontSize: 13, opacity: 0.8 },
  footer: { textAlign: 'center', marginTop: 8 },
});
