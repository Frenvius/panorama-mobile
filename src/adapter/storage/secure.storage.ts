import * as SecureStore from 'expo-secure-store';

export const readJson = async <T>(key: string): Promise<T | null> => {
  const raw = await SecureStore.getItemAsync(key);
  return raw ? (JSON.parse(raw) as T) : null;
};

export const writeJson = (key: string, value: unknown): Promise<void> =>
  SecureStore.setItemAsync(key, JSON.stringify(value));
