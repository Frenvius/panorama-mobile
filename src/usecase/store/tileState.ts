import type { HostTileState } from '~/adapter/storage/secure.storage';

type Transform = (state: HostTileState) => HostTileState | null;

export const createTileStateStore = (
  read: (host: string) => Promise<HostTileState>,
  write: (host: string, state: HostTileState) => Promise<void>
) => {
  const hosts = new Map<string, {
    state: HostTileState | null;
    loading: Promise<void> | null;
    writing: Promise<void>;
    listeners: Set<() => void>;
  }>();
  const get = (host: string) => {
    let entry = hosts.get(host);
    if (!entry) {
      entry = { state: null, loading: null, writing: Promise.resolve(), listeners: new Set() };
      hosts.set(host, entry);
    }
    return entry;
  };
  return {
    snapshot: (host: string) => get(host).state,
    subscribe: (host: string, listener: () => void) => {
      const listeners = get(host).listeners;
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
    load: (host: string) => {
      const entry = get(host);
      if (entry.state || entry.loading) return entry.loading;
      entry.loading = read(host).then((state) => {
        entry.state = state;
        entry.listeners.forEach((listener) => listener());
      }).catch((error: unknown) => {
        console.warn('useTileState read error', error);
      }).finally(() => { entry.loading = null; });
      return entry.loading;
    },
    commit: (host: string, transform: Transform) => {
      const entry = get(host);
      if (!entry.state) return;
      const next = transform(entry.state);
      if (!next) return;
      entry.state = next;
      entry.listeners.forEach((listener) => listener());
      entry.writing = entry.writing.then(() => write(host, next)).catch((error: unknown) => {
        console.warn('useTileState write error', error);
      });
    }
  };
};
