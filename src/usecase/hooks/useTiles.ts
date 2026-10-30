import type { RemoteTile } from '~/domain/interfaces/tile.interface';
import type { PanoramaClient } from '~/adapter/transport/panorama.client';

import React from 'react';

import { ConnectionStatus } from '~/domain/enums/connection.enum';

const POLL_MS = 3000;

export const useTiles = (client: PanoramaClient | null, status: ConnectionStatus) => {
  const [tiles, setTiles] = React.useState<RemoteTile[]>([]);
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  const refresh = React.useCallback(() => {
    if (!client || status !== ConnectionStatus.Ready) return;
    setLoading(true);
    client
      .request<RemoteTile[]>('tiles.list')
      .then((list) => {
        setError(null);
        setTiles(list.filter((tile) => tile.kind === 'terminal' || tile.alive));
      })
      .catch((e: unknown) => setError(String(e)))
      .finally(() => setLoading(false));
  }, [client, status]);

  React.useEffect(() => {
    refresh();
    const timer = setInterval(refresh, POLL_MS);
    return () => clearInterval(timer);
  }, [refresh]);

  return { tiles, error, loading, refresh };
};
