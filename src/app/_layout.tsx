import { router, Stack } from 'expo-router';
import { Pressable, Text } from 'react-native';
import { StatusBar } from 'expo-status-bar';

import { GameProvider } from '@/hooks/useGame';
import { colors } from '@/theme';

export default function RootLayout() {
  return (
    <GameProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.bg },
          headerTintColor: colors.text,
          headerShadowVisible: false,
          contentStyle: { backgroundColor: colors.bg },
        }}
      >
        <Stack.Screen
          name="index"
          options={{
            title: 'Stepgeon',
            // Left, so the dev build's Tools bubble (top right) doesn't cover it.
            headerLeft: () => (
              <Pressable onPress={() => router.push('/settings')} accessibilityRole="button" hitSlop={12}>
                <Text style={{ color: colors.text, fontSize: 16, marginRight: 16 }}>Settings</Text>
              </Pressable>
            ),
          }}
        />
        <Stack.Screen name="gear" options={{ title: 'Gear' }} />
        <Stack.Screen name="logbook" options={{ title: 'Logbook' }} />
        <Stack.Screen name="hometown" options={{ title: 'Hometown' }} />
        <Stack.Screen name="settings" options={{ title: 'Settings' }} />
      </Stack>
    </GameProvider>
  );
}
