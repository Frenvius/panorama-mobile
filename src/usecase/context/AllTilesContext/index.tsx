import type { AllTilesContextValue, AllTilesProviderProps, HostData } from './types';
import type { RemoteTile } from '~/domain/interfaces/tile.interface';
import type { ConnectionStatus } from '~/domain/enums/connection.enum';

import React from 'react';

import { useHosts } from '~/usecase/context/HostsContext';
import { useTiles } from '~/usecase/hooks/useTiles';
import { useTileState } from '~/usecase/hooks/useTileState';
import { useHostClient } from '~/usecase/hooks/useHostClient';
import { dismissClosedTilePushes } from '~/usecase/service/pushCleanup';

const AllTilesContext = React.createContext<AllTilesContextValue | null>(null);

interface HostPollerProps {
  hostId: string;
  onData: (id: string, tiles: RemoteTile[], status: ConnectionStatus, unreadCount: number, markAllRead: () => void) => void;
}

const HostPoller = ({ hostId, onData }: HostPollerProps) => {
  const { client, status } = useHostClient(hostId);
  const { tiles, loaded } = useTiles(client, status);
  const { unreadCount, markAllRead } = useTileState(hostId, tiles);
  const tileIds = tiles.map((tile) => tile.tileId).join('\n');
  React.useEffect(() => {
    if (!loaded) return;
    dismissClosedTilePushes(hostId, new Set(tileIds.split('\n'))).catch((e: Error) => console.warn(`push cleanup failed: ${e.message}`));
  }, [hostId, loaded, tileIds]);
  React.useEffect(() => { onData(hostId, tiles, status, unreadCount, markAllRead); }, [hostId, tiles, status, unreadCount, markAllRead, onData]);
  return null;
};

export const AllTilesProvider = ({ children }: AllTilesProviderProps) => {
  const { hosts } = useHosts();
  const [byHost, setByHost] = React.useState<Record<string, HostData>>({});
  const markAllReadRef = React.useRef<Record<string, () => void>>({});

  const handleData = React.useCallback((id: string, tiles: RemoteTile[], status: ConnectionStatus, unreadCount: number, markAllRead: () => void) => {
    markAllReadRef.current[id] = markAllRead;
    setByHost((prev) => {
      const existing = prev[id];
      if (existing && existing.tiles === tiles && existing.status === status && existing.unreadCount === unreadCount) return prev;
      return { ...prev, [id]: { tiles, status, unreadCount } };
    });
  }, []);

  const markAllRead = React.useCallback((hostId: string) => {
    markAllReadRef.current[hostId]?.();
  }, []);

  const markAllReadAll = React.useCallback(() => {
    Object.values(markAllReadRef.current).forEach((fn) => fn());
  }, []);

  const hasUnread = React.useMemo(() => Object.values(byHost).some((d) => d.unreadCount > 0), [byHost]);

  const value = React.useMemo(
    () => ({ byHost, hasUnread, markAllRead, markAllReadAll }),
    [byHost, hasUnread, markAllRead, markAllReadAll]
  );

  return (
    <AllTilesContext.Provider value={value}>
      {hosts.map((host) => (
        <HostPoller key={host.id} hostId={host.id} onData={handleData} />
      ))}
      {children}
    </AllTilesContext.Provider>
  );
};

export const useAllTiles = () => {
  const context = React.useContext(AllTilesContext);
  if (!context) throw new Error('useAllTiles must be used inside AllTilesProvider');
  return context;
};
