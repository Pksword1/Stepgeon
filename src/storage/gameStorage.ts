import AsyncStorage from '@react-native-async-storage/async-storage';

import { deserialize, serialize, type GameState } from '@/game';

const KEY = 'stepgeon/game-state';

export async function loadGame(): Promise<GameState> {
  return deserialize(await AsyncStorage.getItem(KEY));
}

export async function saveGame(state: GameState): Promise<void> {
  await AsyncStorage.setItem(KEY, serialize(state));
}
