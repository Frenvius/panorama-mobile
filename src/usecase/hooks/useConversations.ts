import type { PanoramaClient } from '~/adapter/transport/panorama.client';
import type { ConversationEntry, ConversationHistoryParams } from '~/domain/interfaces/conversation.interface';

import React from 'react';

export const useConversations = (client: PanoramaClient | null, params: ConversationHistoryParams | null) => {
  const [entries, setEntries] = React.useState<ConversationEntry[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const requestIdRef = React.useRef(0);

  const tileId = params && 'tileId' in params ? params.tileId : null;
  const cwd = params && 'cwd' in params ? params.cwd : null;
  const agent = params && 'agent' in params ? params.agent : null;

  React.useEffect(() => {
    requestIdRef.current += 1;
    setEntries([]);
    setError(null);
    setLoading(false);
  }, [tileId, cwd, agent]);

  const load = React.useCallback(() => {
    if (!client) return;
    const rpcParams = tileId ? { tileId } : cwd && agent ? { cwd, agent } : null;
    if (!rpcParams) return;
    const requestId = ++requestIdRef.current;
    setLoading(true);
    setError(null);
    client
      .request<ConversationEntry[]>('agent.history', rpcParams)
      .then((result) => {
        if (requestIdRef.current !== requestId) return;
        setEntries(Array.isArray(result) ? result : []);
      })
      .catch((e: unknown) => {
        if (requestIdRef.current !== requestId) return;
        setError(e instanceof Error ? e.message : String(e));
      })
      .finally(() => {
        if (requestIdRef.current !== requestId) return;
        setLoading(false);
      });
  }, [client, tileId, cwd, agent]);

  return { entries, loading, error, load, refresh: load };
};
