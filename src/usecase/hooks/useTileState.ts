import type { RemoteTile } from '~/domain/interfaces/tile.interface';
import type { HostTileState } from '~/adapter/storage/secure.storage';

import React from 'react';
import { useFocusEffect } from 'expo-router';

import { readTileState, writeTileState } from '~/adapter/storage/secure.storage';
import { createTileStateStore } from '~/usecase/store/tileState';

const EMPTY_STATE: HostTileState = { pinned: [], lastSeen: {} };
const store = createTileStateStore(readTileState, writeTileState);

const isTileUnread = (tile: RemoteTile, lastSeen: Record<string, number>): boolean => {
  const seen = lastSeen[tile.tileId];
  if (seen === undefined) return false;
  if (seen < 0) return true;
  return (tile.lastActivity ?? 0) > seen;
};

const readTimestamp = (tile: RemoteTile): number => tile.lastActivity ?? 0;

export const useTileState = (hostId: string, tiles: RemoteTile[], reconcile = true) => {
  const subscribe = React.useCallback((listener: () => void) => store.subscribe(hostId, listener), [hostId]);
  const snapshot = React.useCallback(() => store.snapshot(hostId), [hostId]);
  const stored = React.useSyncExternalStore(subscribe, snapshot, snapshot);
  const state = stored ?? EMPTY_STATE;
  const loaded = stored !== null;

  React.useEffect(() => { void store.load(hostId); }, [hostId, tiles]);

  const commit = React.useCallback(
    (transform: (prev: HostTileState) => HostTileState | null) => store.commit(hostId, transform),
    [hostId]
  );

  React.useEffect(() => {
    if (!loaded || !reconcile || tiles.length === 0) return;
    commit((prev) => {
      const liveIds = new Set(tiles.map((t) => t.tileId));
      const nextPinned = prev.pinned.filter((id) => liveIds.has(id));
      let changed = nextPinned.length !== prev.pinned.length;
      const nextLastSeen: Record<string, number> = {};
      for (const [id, value] of Object.entries(prev.lastSeen)) {
        if (liveIds.has(id)) nextLastSeen[id] = value;
        else changed = true;
      }
      for (const tile of tiles) {
        if (nextLastSeen[tile.tileId] === undefined) {
          nextLastSeen[tile.tileId] = readTimestamp(tile);
          changed = true;
        }
      }
      return changed ? { pinned: nextPinned, lastSeen: nextLastSeen } : null;
    });
  }, [loaded, reconcile, tiles, commit]);

  const pinnedIds = React.useMemo(() => new Set(state.pinned), [state.pinned]);
  const unreadCount = React.useMemo(
    () => tiles.filter((tile) => isTileUnread(tile, state.lastSeen)).length,
    [tiles, state.lastSeen]
  );
  const isUnread = React.useCallback(
    (tile: RemoteTile): boolean => isTileUnread(tile, state.lastSeen),
    [state.lastSeen]
  );
  const togglePin = React.useCallback((tileId: string) => {
    commit((prev) => ({
      ...prev,
      pinned: prev.pinned.includes(tileId) ? prev.pinned.filter((id) => id !== tileId) : [...prev.pinned, tileId]
    }));
  }, [commit]);
  const markRead = React.useCallback((tile: RemoteTile) => {
    const seen = readTimestamp(tile);
    commit((prev) => prev.lastSeen[tile.tileId] === seen
      ? null
      : { ...prev, lastSeen: { ...prev.lastSeen, [tile.tileId]: seen } });
  }, [commit]);
  const markUnread = React.useCallback((tile: RemoteTile) => {
    commit((prev) => prev.lastSeen[tile.tileId] === -1
      ? null
      : { ...prev, lastSeen: { ...prev.lastSeen, [tile.tileId]: -1 } });
  }, [commit]);
  const markAllRead = React.useCallback(() => {
    if (tiles.length === 0) return;
    commit((prev) => {
      let changed = false;
      const nextLastSeen = { ...prev.lastSeen };
      for (const tile of tiles) {
        const seen = readTimestamp(tile);
        if (nextLastSeen[tile.tileId] !== seen) {
          nextLastSeen[tile.tileId] = seen;
          changed = true;
        }
      }
      return changed ? { ...prev, lastSeen: nextLastSeen } : null;
    });
  }, [tiles, commit]);

  return { loaded, pinnedIds, unreadCount, isUnread, togglePin, markRead, markUnread, markAllRead };
};

export const useMarkTileRead = (hostId: string, tileId: string, tiles: RemoteTile[]) => {
  const { loaded, markRead } = useTileState(hostId, tiles, false);
  const [focused, setFocused] = React.useState(false);
  const marked = React.useRef(false);
  useFocusEffect(React.useCallback(() => {
    marked.current = false;
    setFocused(true);
    return () => setFocused(false);
  }, [hostId, tileId]));
  React.useEffect(() => {
    const tile = tiles.find((item) => item.tileId === tileId);
    if (!focused || !loaded || !tile || marked.current) return;
    marked.current = true;
    markRead(tile);
  }, [focused, loaded, tiles, tileId, markRead]);
};
