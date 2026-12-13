import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { compareItems, DEFAULT_BALANCE, describeItem, gearStats, getItem, SLOTS, wornItem, type Item, type Slot } from '@/game';
import { useGame } from '@/hooks/useGame';
import { colors } from '@/theme';

const SLOT_NAMES: Record<Slot, string> = {
  weapon: 'Weapon',
  head: 'Head',
  body: 'Body',
  feet: 'Feet',
};

/** Text colour for an item's rarity. */
export const rarityColor = (item: Item) => (item.rarity === 'epic' ? colors.epic : item.rarity === 'rare' ? colors.rare : colors.text);

/** What the hero wears, and the bag: tap a bag item to wear it. */
export default function GearScreen() {
  const { state, wearItem } = useGame();
  if (!state) return null;
  const g = gearStats(state.equipment);
  // Best first: highest tier, then rarest, then slot order.
  const bag = state.bag
    .map((id) => getItem(id))
    .filter((item) => item !== null)
    .sort((a, b) => compareItems(b, a) || SLOTS.indexOf(a.slot) - SLOTS.indexOf(b.slot));
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.card}>
        <Text style={styles.label}>Worn</Text>
        {SLOTS.map((slot) => {
          const item = wornItem(state.equipment, slot);
          return (
            <View key={slot} style={styles.slot}>
              <Text style={styles.slotName}>{SLOT_NAMES[slot]}</Text>
              <View style={styles.slotItem}>
                <Text style={[styles.text, item && { color: rarityColor(item) }]}>
                  {item ? item.name : slot === 'weapon' ? 'Bare hands' : 'Nothing'}
                </Text>
                <Text style={styles.muted}>{item ? describeItem(item) : slot === 'weapon' ? 'every step' : ' '}</Text>
              </View>
            </View>
          );
        })}
        <Text style={styles.muted}>
          Armor {g.armor} · Dodge {Math.round(g.dodge * 100)}% · Crit {Math.round(g.crit * 100)}%
        </Text>
      </View>

      <Text style={styles.section}>
        Bag · {state.bag.length} / {DEFAULT_BALANCE.gear.bagCap} · tap to wear
      </Text>
      {bag.length === 0 && (
        <Text style={styles.muted}>
          {state.settings.autoEquip
            ? 'Empty. Enemies and chests drop gear: anything better than what you wear (a higher tier, or the same tier and rarer) goes straight on, the rest lands here.'
            : 'Empty. Enemies and chests drop gear, and it all lands here (auto-equip is off in Settings).'}
        </Text>
      )}
      {bag.map((item, i) => {
        return (
          <Pressable
            key={`${item.id}-${i}`}
            style={styles.button}
            onPress={() => wearItem(item.id)}
            accessibilityRole="button"
            accessibilityLabel={`Wear ${item.name}`}
          >
            <Text style={[styles.buttonTitle, { color: rarityColor(item) }]}>
              {item.name} · {SLOT_NAMES[item.slot]}
            </Text>
            <Text style={styles.buttonSub}>{describeItem(item)}</Text>
          </Pressable>
        );
      })}
      <Text style={[styles.muted, styles.footer]}>Gear stays through blackouts and is lost on prestige. Duplicates sell for gold, and so does the weakest item when the bag is full.</Text>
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
    gap: 10,
  },
  label: {
    color: colors.muted,
    fontSize: 13,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  section: {
    color: colors.muted,
    fontSize: 13,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginTop: 8,
  },
  slot: { flexDirection: 'row', gap: 12 },
  slotName: { color: colors.muted, fontSize: 14, width: 64 },
  slotItem: { flex: 1, gap: 2 },
  text: { color: colors.text, fontSize: 15 },
  muted: { color: colors.muted, fontSize: 14 },
  button: {
    backgroundColor: colors.border,
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
    gap: 2,
  },
  buttonTitle: { color: colors.text, fontSize: 16, fontWeight: '600' },
  buttonSub: { color: colors.text, fontSize: 13, opacity: 0.8 },
  footer: { textAlign: 'center', marginTop: 8 },
});
