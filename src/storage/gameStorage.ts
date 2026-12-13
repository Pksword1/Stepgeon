import AsyncStorage from '@react-native-async-storage/async-storage';

import { deserialize, serialize, type GameState } from '@/game';

const KEY = 'stepgeon/game-state';

/** A random seed for a new game's random numbers (game logic itself never calls Math.random). */
const randomSeed = () => Math.floor(Math.random() * 0x100000000);

export async function loadGame(): Promise<GameState> {
  return deserialize(await AsyncStorage.getItem(KEY), randomSeed());
}

export async function saveGame(state: GameState): Promise<void> {
  await AsyncStorage.setItem(KEY, serialize(state));
}
