import { WithSkiaWeb } from '@shopify/react-native-skia/lib/module/web';
import { StyleSheet, Text, View } from 'react-native';

import { colors } from '@/theme';

import type { CorridorViewProps } from './CorridorCanvas';

export type { CorridorViewProps, PlaybackRequest } from './CorridorCanvas';

/**
 * Web preview: Skia runs on CanvasKit (WASM), which must load before the
 * corridor can draw. `npm run web` copies canvaskit.wasm into public/.
 */
export function CorridorView(props: CorridorViewProps) {
  return (
    <WithSkiaWeb
      opts={{ locateFile: (file: string) => `/${file}` }}
      getComponent={() => import('./CorridorCanvas')}
      componentProps={props}
      fallback={
        <View style={styles.fallback}>
          <Text style={styles.text}>Lighting the corridor…</Text>
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  fallback: {
    height: 280,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: '#07050b',
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { color: colors.muted, fontSize: 14 },
});
