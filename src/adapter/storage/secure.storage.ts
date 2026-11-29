import * as SecureStore from 'expo-secure-store';

export interface HostTileState {
  pinned: string[];
  lastSeen: Record<string, number>;
}

const sanitizeKeyPart = (value: string): string => value.replace(/[^A-Za-z0-9._-]/g, '_');

const tileStateKey = (hostId: string): string => `tileState.${sanitizeKeyPart(hostId)}`;

export const readJson = async <T>(key: string): Promise<T | null> => {
  const raw = await SecureStore.getItemAsync(key);
  return raw ? (JSON.parse(raw) as T) : null;
};

export const writeJson = (key: string, value: unknown): Promise<void> =>
  SecureStore.setItemAsync(key, JSON.stringify(value));

export const readTileState = async (hostId: string): Promise<HostTileState> => {
  const stored = await readJson<Partial<HostTileState>>(tileStateKey(hostId));
  const pinned = Array.isArray(stored?.pinned)
    ? stored.pinned.filter((id): id is string => typeof id === 'string')
    : [];
  const lastSeen: Record<string, number> = {};
  if (stored?.lastSeen && typeof stored.lastSeen === 'object') {
    for (const [id, value] of Object.entries(stored.lastSeen)) {
      if (typeof value === 'number' && Number.isFinite(value)) {
        lastSeen[id] = value;
      }
    }
  }
  return { pinned, lastSeen };
};

export const writeTileState = (hostId: string, state: HostTileState): Promise<void> =>
  writeJson(tileStateKey(hostId), state);
