import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';

import { useGame } from '@/hooks/useGame';
import { colors } from '@/theme';

/** Player settings. Kept through blackouts and prestige. */
export default function SettingsScreen() {
  const { state, setAutoEquip } = useGame();
  if (!state) return null;
  const on = state.settings.autoEquip;
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.card}>
        <View style={styles.row}>
          <View style={styles.rowText}>
            <Text style={styles.title}>Auto-equip better gear</Text>
            <Text style={styles.muted}>
              {on
                ? 'A dropped item of a higher tier than what you wear goes straight on. Everything else lands in the bag.'
                : 'Every dropped item lands in the bag. Wear items from the Gear screen.'}
            </Text>
          </View>
          <Switch
            value={on}
            onValueChange={setAutoEquip}
            accessibilityLabel="Auto-equip better gear"
            trackColor={{ true: colors.accent, false: colors.border }}
          />
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12, backgroundColor: colors.bg, flexGrow: 1 },
  card: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  rowText: { flex: 1, gap: 4 },
  title: { color: colors.text, fontSize: 16, fontWeight: '600' },
  muted: { color: colors.muted, fontSize: 14 },
});
