import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import {
  brewCost,
  buildBlock,
  buildingCost,
  buildingLevel,
  canDrink,
  canRepeat,
  componentList,
  cropIds,
  cropKnown,
  DEFAULT_BALANCE,
  maxBrew,
  nextReveal,
  potionEffect,
  waitLabel,
  type BuildingId,
  type GameState,
} from '@/game';
import { useGame, type UseGame } from '@/hooks/useGame';
import { colors } from '@/theme';

const town = DEFAULT_BALANCE.hometown;
const BUILDINGS: { id: BuildingId; what: string }[] = [
  { id: 'farm', what: 'Grows herbs while you live your day' },
  { id: 'stove', what: 'Brews herbs and Hide into potions' },
  { id: 'plot', what: 'One more plot on the farm' },
];
/** How often the waiting times and finished work are refreshed while the screen is open. */
const REFRESH_MS = 10_000;

/** The Hometown: Homestones, what can be built, the farm, the stove and the potion shelf. */
export default function HometownScreen() {
  const game = useGame();
  const { state, collect } = game;
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const refresh = () => {
      setNow(Date.now());
      collect();
    };
    refresh();
    const timer = setInterval(refresh, REFRESH_MS);
    return () => clearInterval(timer);
  }, [collect]);
  if (!state) return null;

  const t = state.hometown;
  const next = nextReveal(state);
  const toBuild = BUILDINGS.filter(({ id }) => !['done', 'floor', 'farm'].includes(buildBlock(state, id) ?? ''));
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.card}>
        <Text style={styles.label}>Hometown</Text>
        <Text style={[styles.big, { color: colors.gold }]}>
          {t.homestones.toLocaleString()} Homestone{t.homestones === 1 ? '' : 's'}
        </Text>
        <Text style={styles.muted}>
          You earn 1 for every {town.stepsPerHomestone} steps and 1 for each new deepest floor of a run. The town stays through
          blackouts and prestige.
        </Text>
        {next && (
          <Text style={styles.text}>
            Next: {next.name}. Reach floor {next.floor}.
          </Text>
        )}
      </View>

      {toBuild.map(({ id, what }) => (
        <Button
          key={id}
          title={`Build: ${id === 'plot' ? `farm plot ${buildingLevel(state, id) + 2}` : town.buildings[id].name}`}
          sub={`${what} · ${buildingCost(state, id)} Homestones`}
          enabled={buildBlock(state, id) === null}
          onPress={() => game.build(id)}
        />
      ))}

      {(t.plots.length > 0 || t.stove) && (
        <Button title="Repeat all" sub="Replants and brews the same as last time" enabled={canRepeat(state)} onPress={game.repeatTown} />
      )}
      {t.plots.length > 0 && <Farm state={state} game={game} now={now} />}
      {t.stove && <Stove state={state} game={game} now={now} />}
      {t.stove && <Shelf state={state} game={game} />}
    </ScrollView>
  );
}

const known = (state: GameState) => cropIds().filter((c) => cropKnown(state, c));

function Farm({ state, game, now }: { state: GameState; game: UseGame; now: number }) {
  const t = state.hometown;
  return (
    <View style={styles.card}>
      <Text style={styles.label}>Farm</Text>
      <Text style={styles.text}>
        Herbs:{' '}
        {known(state)
          .map((c) => `${t.herbs[c]} ${town.crops[c].name}`)
          .join(' · ')}
      </Text>
      {t.plots.map((p, i) => (
        <View key={i} style={styles.block}>
          {p.readyAt !== null && p.crop !== null ? (
            <Text style={styles.text}>
              Plot {i + 1}: {town.crops[p.crop].name} · {waitLabel(p.readyAt, now)}
            </Text>
          ) : (
            <>
              <Text style={styles.text}>Plot {i + 1}: empty</Text>
              <View style={styles.row}>
                {known(state).map((c) => (
                  <Button
                    key={c}
                    grow
                    title={`Plant ${town.crops[c].name}`}
                    sub={`${town.crops[c].growHours} h · ${town.crops[c].harvest} herbs`}
                    enabled
                    onPress={() => game.plant(i, c)}
                  />
                ))}
              </View>
            </>
          )}
        </View>
      ))}
      <Text style={styles.muted}>Ripe crops come in by themselves when you open the app, and never wither.</Text>
    </View>
  );
}

function Stove({ state, game, now }: { state: GameState; game: UseGame; now: number }) {
  const stove = state.hometown.stove;
  if (!stove) return null;
  const busy = stove.readyAt !== null && stove.crop !== null;
  return (
    <View style={styles.card}>
      <Text style={styles.label}>Stove</Text>
      <Text style={styles.muted}>You carry {(state.components.hide ?? 0).toLocaleString()} Hide.</Text>
      {busy && stove.crop !== null && stove.readyAt !== null ? (
        <Text style={styles.text}>
          Brewing {stove.count} {town.crops[stove.crop].name} potion{stove.count === 1 ? '' : 's'} · {waitLabel(stove.readyAt, now)}
        </Text>
      ) : (
        known(state).map((c) => {
          const most = maxBrew(state, c);
          const count = Math.max(1, most);
          const cost = brewCost(state, c, count);
          const { name, potion } = town.crops[c];
          const full = state.hometown.potions[c] >= town.shelf;
          return (
            <Button
              key={c}
              title={`Brew ${count} ${name} potion${count === 1 ? '' : 's'}`}
              sub={full ? 'The shelf is full' : `${cost.herbs} ${name}, ${componentList(cost.components)} · ${potion.brewHours} h`}
              enabled={most > 0}
              onPress={() => game.brew(c, most)}
            />
          );
        })
      )}
    </View>
  );
}

function Shelf({ state, game }: { state: GameState; game: UseGame }) {
  const t = state.hometown;
  return (
    <View style={styles.card}>
      <Text style={styles.label}>Potions</Text>
      {known(state).map((c) => (
        <View key={c} style={styles.block}>
          <Text style={styles.text}>
            {town.crops[c].name} potion · {t.potions[c]} of {town.shelf} on the shelf
          </Text>
          <Text style={styles.muted}>{potionEffect(c)}</Text>
          {t.active[c] > 0 && <Text style={[styles.text, { color: colors.progress }]}>Running: {t.active[c].toLocaleString()} steps left</Text>}
          <Button
            title="Drink"
            sub={t.potions[c] > 0 && !canDrink(state, c) ? `At most ${town.potionStepsMax.toLocaleString()} steps can be lined up` : undefined}
            enabled={canDrink(state, c)}
            onPress={() => game.drink(c)}
          />
        </View>
      ))}
      <Text style={styles.muted}>Drinking more of the same adds steps, not strength. Potions don&apos;t heal.</Text>
    </View>
  );
}

function Button({ title, sub, enabled, onPress, grow = false }: { title: string; sub?: string; enabled: boolean; onPress: () => void; grow?: boolean }) {
  return (
    <Pressable style={[styles.button, grow && styles.grow, !enabled && styles.buttonDisabled]} onPress={onPress} disabled={!enabled} accessibilityRole="button">
      <Text style={styles.buttonTitle}>{title}</Text>
      {sub && <Text style={styles.buttonSub}>{sub}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12, backgroundColor: colors.bg, flexGrow: 1 },
  card: { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1, borderRadius: 12, padding: 16, gap: 10 },
  block: { gap: 6 },
  grow: { flexGrow: 1 },
  row: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  label: { color: colors.muted, fontSize: 13, textTransform: 'uppercase', letterSpacing: 1 },
  big: { fontSize: 26, fontWeight: '700' },
  text: { color: colors.text, fontSize: 15 },
  muted: { color: colors.muted, fontSize: 14 },
  button: { backgroundColor: colors.accent, borderRadius: 12, padding: 14, alignItems: 'center', gap: 2 },
  buttonDisabled: { backgroundColor: colors.disabled },
  buttonTitle: { color: colors.text, fontSize: 16, fontWeight: '600' },
  buttonSub: { color: colors.text, fontSize: 13, opacity: 0.8 },
});
