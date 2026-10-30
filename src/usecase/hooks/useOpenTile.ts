import type { RemoteTile } from '~/domain/interfaces/tile.interface';
import type { PanoramaClient } from '~/adapter/transport/panorama.client';

import React from 'react';

const SPAWN_TIMEOUT_MS = 10000;
const SPAWN_POLL_MS = 300;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const waitForTile = async (client: PanoramaClient, tileId: string): Promise<RemoteTile | null> => {
  const deadline = Date.now() + SPAWN_TIMEOUT_MS;
  while (Date.now() < deadline) {
    const tiles = await client.request<RemoteTile[]>('tiles.list');
    const tile = tiles.find((t) => t.tileId === tileId);
    if (tile) return tile;
    await sleep(SPAWN_POLL_MS);
  }
  return null;
};

export const useOpenTile = (client: PanoramaClient | null) => {
  const [opening, setOpening] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const open = React.useCallback(
    async (cwd: string, agent: string | null): Promise<RemoteTile | null> => {
      if (!client) return null;
      setOpening(true);
      setError(null);
      try {
        const { tileId } = await client.request<{ tileId: string }>('tile.open', agent ? { cwd, agent } : { cwd });
        const tile = await waitForTile(client, tileId);
        if (!tile) setError('The computer did not start the terminal in time.');
        return tile;
      } catch (e) {
        setError(String(e));
        return null;
      } finally {
        setOpening(false);
      }
    },
    [client]
  );

  return { open, opening, error };
};
