import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { bonusLine, countsLine, DEFAULT_BALANCE, itemId, materialName, type Logbook } from '@/game';
import { useGame } from '@/hooks/useGame';
import { colors } from '@/theme';

const b = DEFAULT_BALANCE;
const RARITY_MARKS = [
  { rarity: 'common', color: colors.text },
  { rarity: 'rare', color: colors.rare },
  { rarity: 'epic', color: colors.epic },
] as const;

/** The logbook: bonuses, a page per biome (creatures and places), and the item grid. */
export default function LogbookScreen() {
  const { state } = useGame();
  if (!state) return null;
  const lb = state.logbook;
  const deepest = state.records.deepestFloor;
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.card}>
        <Text style={styles.label}>Logbook</Text>
        <Text style={[styles.text, { color: colors.gold }]}>{bonusLine(lb)}</Text>
        <Text style={styles.muted}>{countsLine(lb)}</Text>
        <Text style={styles.muted}>
          Kills can write a creature&apos;s page, walking finds places, and new items are noted when they come to you. Kept for
          good, through blackouts and prestige.
        </Text>
      </View>
      {b.biomes.map((biome, i) => {
        const reached = deepest >= 1 + i * b.floorsPerBiome;
        const types = [...new Set(biome.roster.flat())];
        return (
          <View key={biome.id} style={styles.card}>
            <Text style={styles.label}>{biome.name}</Text>
            {!reached ? (
              <Text style={styles.muted}>Not reached yet.</Text>
            ) : (
              <>
                {types.map((t) => (
                  <Creature key={t} id={t} lb={lb} />
                ))}
                {(biome.places ?? []).map((p) =>
                  lb.places.includes(p.id) ? (
                    <View key={p.id} style={styles.entry}>
                      <Text style={styles.text}>{p.name}</Text>
                      <Text style={styles.muted}>{p.note}</Text>
                    </View>
                  ) : (
                    <Text key={p.id} style={styles.muted}>
                      ??? (a place not yet found)
                    </Text>
                  ),
                )}
              </>
            )}
          </View>
        );
      })}
      <View style={styles.card}>
        <Text style={styles.label}>Items</Text>
        <View style={styles.gridRow}>
          <Text style={[styles.gridHead, styles.gridMaterial]} />
          {Object.values(b.gear.kinds).map((k) => (
            <Text key={k.name} style={styles.gridHead}>
              {k.name}
            </Text>
          ))}
        </View>
        {Array.from({ length: b.logbook.itemTiers }, (_, i) => i + 1).map((tier) => (
          <View key={tier} style={styles.gridRow}>
            <Text style={[styles.muted, styles.gridMaterial]}>{materialName(tier)}</Text>
            {Object.keys(b.gear.kinds).map((kind) => (
              <Text key={kind} style={styles.gridCell}>
                {RARITY_MARKS.map((m) => (
                  <Text key={m.rarity} style={{ color: lb.items.includes(itemId(kind, tier, m.rarity)) ? m.color : colors.disabled }}>
                    {lb.items.includes(itemId(kind, tier, m.rarity)) ? '●' : '○'}
                  </Text>
                ))}
              </Text>
            ))}
          </View>
        ))}
        <Text style={styles.muted}>● Common · <Text style={{ color: colors.rare }}>● Rare</Text> · <Text style={{ color: colors.epic }}>● Epic</Text></Text>
      </View>
    </ScrollView>
  );
}

function Creature({ id, lb }: { id: string; lb: Logbook }) {
  const type = b.enemyTypes[id];
  const kills = lb.kills[id] ?? 0;
  const written = lb.creatures.includes(id);
  return (
    <View style={styles.entry}>
      <Text style={written ? styles.text : styles.muted}>
        {written ? type.name : '???'} · beaten {kills.toLocaleString()}
      </Text>
      {written && <Text style={styles.muted}>{type.note}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12, backgroundColor: colors.bg, flexGrow: 1 },
  card: { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1, borderRadius: 12, padding: 16, gap: 10 },
  label: { color: colors.muted, fontSize: 13, textTransform: 'uppercase', letterSpacing: 1 },
  text: { color: colors.text, fontSize: 15 },
  muted: { color: colors.muted, fontSize: 14 },
  entry: { gap: 2 },
  gridRow: { flexDirection: 'row', alignItems: 'center' },
  gridHead: { flex: 1, color: colors.muted, fontSize: 12, textAlign: 'center' },
  gridMaterial: { flex: 1.4, textAlign: 'left', fontSize: 13 },
  gridCell: { flex: 1, textAlign: 'center', fontSize: 12, letterSpacing: 1 },
});
