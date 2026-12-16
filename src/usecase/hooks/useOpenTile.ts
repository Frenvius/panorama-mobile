import type { ChatOpenParams } from '~/domain/interfaces/chat.interface';
import type { ConversationAgent } from '~/domain/interfaces/conversation.interface';
import type { RemoteTile } from '~/domain/interfaces/tile.interface';
import type { PanoramaClient } from '~/adapter/transport/panorama.client';

import React from 'react';

import { wave2Service } from '~/usecase/service/wave2';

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

  const run = async (task: () => Promise<RemoteTile | null>): Promise<RemoteTile | null> => {
    setOpening(true);
    setError(null);
    try {
      return await task();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      return null;
    } finally {
      setOpening(false);
    }
  };

  const open = React.useCallback(
    (cwd: string, agent: string | null, resume?: string, spaceId?: string | null) =>
      run(async () => {
        if (!client) return null;
        const params: Record<string, string> = { cwd };
        if (agent) params.agent = agent;
        if (agent && resume) params.resume = resume;
        if (spaceId) params.spaceId = spaceId;
        const { tileId } = await client.request<{ tileId: string }>('tile.open', params);
        const tile = await waitForTile(client, tileId);
        if (!tile) throw new Error('The computer did not start the terminal in time.');
        return tile;
      }),
    [client]
  );

  const openChat = React.useCallback(
    (cwd: string, agent: ConversationAgent, resume?: string, spaceId?: string | null) =>
      run(async () => {
        if (!client) return null;
        const params: ChatOpenParams = { cwd, agent };
        if (resume) params.resume = resume;
        if (spaceId) params.spaceId = spaceId;
        const { tileId } = await wave2Service.openChat(client, params);
        const tile = await waitForTile(client, tileId);
        if (!tile) throw new Error('The computer did not start the chat in time.');
        return tile;
      }),
    [client]
  );

  return { open, openChat, opening, error };
};
