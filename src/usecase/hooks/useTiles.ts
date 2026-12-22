import type { RemoteTile } from '~/domain/interfaces/tile.interface';
import type { PanoramaClient } from '~/adapter/transport/panorama.client';

import React from 'react';

import { ConnectionStatus } from '~/domain/enums/connection.enum';

const POLL_MS = 3000;

export const useTiles = (client: PanoramaClient | null, status: ConnectionStatus) => {
  const [tiles, setTiles] = React.useState<RemoteTile[]>([]);
  const [error, setError] = React.useState<string | null>(null);
  const [refreshing, setRefreshing] = React.useState(false);
  const [loaded, setLoaded] = React.useState(false);

  const load = React.useCallback(async () => {
    if (!client || status !== ConnectionStatus.Ready) return;
    try {
      const list = await client.request<RemoteTile[]>('tiles.list');
      setError(null);
      setLoaded(true);
      setTiles(list.filter((tile) => tile.kind === 'terminal' || tile.kind === 'canvas' || tile.kind === 'chat' || tile.alive));
    } catch (e: unknown) {
      setError(String(e));
    }
  }, [client, status]);

  const refresh = React.useCallback(() => {
    setRefreshing(true);
    void load().finally(() => setRefreshing(false));
  }, [load]);

  React.useEffect(() => {
    void load();
    const timer = setInterval(() => void load(), POLL_MS);
    return () => clearInterval(timer);
  }, [load]);

  return { tiles, loaded, error, refreshing, refresh };
};
