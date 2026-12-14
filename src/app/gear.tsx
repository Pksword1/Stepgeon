import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import {
  compareItems,
  componentList,
  craftTier,
  DEFAULT_BALANCE,
  describeItem,
  gearStats,
  beats,
  getItem,
  materialName,
  RARITIES,
  recipes,
  SET_SLOTS,
  setHint,
  setLine,
  setName,
  SLOTS,
  wornItem,
  wornSet,
  type Equipment,
  type Item,
  type Rarity,
  type Recipe,
  type Slot,
} from '@/game';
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
  const { state, wearItem, craft } = useGame();
  const [rarity, setRarity] = useState<Rarity>('common');
  if (!state) return null;
  const g = gearStats(state.equipment);
  const set = wornSet(state.equipment);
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
                {item && SET_SLOTS.includes(slot) && <Text style={styles.muted}>{setName(item.tier)}</Text>}
              </View>
            </View>
          );
        })}
        <Text style={styles.muted}>
          Armor {g.armor} · Dodge {Math.round(g.dodge * 100)}% · Crit {Math.round(g.crit * 100)}%
        </Text>
        {set && <Text style={styles.setLine}>{setLine(set)}</Text>}
      </View>

      <Text style={styles.section}>Craft · {materialName(craftTier(state))} tier</Text>
      <View style={styles.card}>
        <Text style={styles.text}>{componentList(state.components) || 'No components yet'}</Text>
        <View style={styles.switch}>
          {RARITIES.map((r) => (
            <Pressable
              key={r}
              style={[styles.switchOption, r === rarity && styles.switchOn]}
              onPress={() => setRarity(r)}
              accessibilityRole="button"
              accessibilityState={{ selected: r === rarity }}
            >
              <Text style={[styles.switchText, { color: RARITY_COLORS[r] }]}>{RARITY_NAMES[r]}</Text>
            </Pressable>
          ))}
        </View>
        {recipes(state, rarity).map((r) => (
          <RecipeRow key={r.id} recipe={r} equipment={state.equipment} onCraft={() => craft(r.id)} />
        ))}
        <Text style={styles.muted}>Rats drop Hide, Goblins Scrap, Ogres Tusk; chests hold some of each. Crafted gear goes straight on. Recipes are for the tier of your deepest floor this run. Two or three armor pieces of one material make a set with a bonus.</Text>
      </View>

      <Text style={styles.section}>
        Bag · {state.bag.length} / {DEFAULT_BALANCE.gear.bagCap} · tap to wear
      </Text>
      {bag.length === 0 && (
        <Text style={styles.muted}>
          {state.settings.autoEquip
            ? 'Empty. Enemies and chests drop gear: a better weapon (a higher tier, or the same tier and rarer) or armor with better stats goes straight on, the rest lands here.'
            : 'Empty. Enemies and chests drop gear, and it all lands here (auto-equip is off in Settings).'}
        </Text>
      )}
      {bag.map((item, i) => {
        const hint = setHint(state.equipment, item);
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
            {hint && <Text style={styles.setLine}>{hint}</Text>}
          </Pressable>
        );
      })}
      <Text style={[styles.muted, styles.footer]}>Gear and components stay through blackouts and are lost on prestige. Duplicates sell for gold, and so does the weakest item when the bag is full.</Text>
    </ScrollView>
  );
}

const RARITY_NAMES: Record<Rarity, string> = { common: 'Common', rare: 'Rare', epic: 'Epic' };
const RARITY_COLORS: Record<Rarity, string> = { common: colors.text, rare: colors.rare, epic: colors.epic };

const BLOCK_TEXT = { owned: 'Owned', short: 'Need more', tier: 'Go deeper', unknown: '' } as const;

/** One recipe: the item, its stats, its cost, and a Craft button (greyed when it can't be crafted). */
function RecipeRow({ recipe, equipment, onCraft }: { recipe: Recipe; equipment: Equipment; onCraft: () => void }) {
  const { item, cost, block } = recipe;
  const worn = wornItem(equipment, item.slot);
  const hint = block === 'owned' ? null : setHint(equipment, item);
  const ok = block === null;
  // Crafted gear goes straight on, so warn when it wouldn't beat what is worn.
  const worse = ok && worn !== null && !beats(item, worn);
  return (
    <View style={styles.recipe}>
      <View style={styles.slotItem}>
        <Text style={[styles.text, { color: rarityColor(item) }]}>{item.name}</Text>
        <Text style={styles.muted}>{describeItem(item)}</Text>
        <Text style={styles.muted}>{componentList(cost)}</Text>
        {hint && <Text style={styles.setLine}>{hint}</Text>}
        {worse && <Text style={styles.warn}>Not better than your {worn.name}</Text>}
      </View>
      <Pressable
        style={[styles.craftButton, !ok && styles.craftOff]}
        onPress={onCraft}
        disabled={!ok}
        accessibilityRole="button"
        accessibilityLabel={`Craft ${item.name}`}
        accessibilityState={{ disabled: !ok }}
      >
        <Text style={styles.craftText}>{ok ? 'Craft' : BLOCK_TEXT[block]}</Text>
      </Pressable>
    </View>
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
  switch: { flexDirection: 'row', gap: 8 },
  switchOption: { flex: 1, borderRadius: 8, borderWidth: 1, borderColor: colors.border, paddingVertical: 6, alignItems: 'center' },
  switchOn: { backgroundColor: colors.border },
  switchText: { fontSize: 14, fontWeight: '600' },
  recipe: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  setLine: { color: colors.gold, fontSize: 14 },
  craftButton: { backgroundColor: colors.accent, borderRadius: 8, paddingVertical: 8, paddingHorizontal: 12, minWidth: 92, alignItems: 'center' },
  craftOff: { backgroundColor: colors.disabled },
  warn: { color: colors.danger, fontSize: 13 },
  craftText: { color: colors.text, fontSize: 14, fontWeight: '600' },
});
