import type { PanoramaClient } from '~/adapter/transport/panorama.client';
import type { ChatItem, LiveState, AgentStatus, ChatHistory, PermissionPrompt } from '~/domain/interfaces/chat.interface';

import React from 'react';

import { toChatEntries, visibleLive } from '~/usecase/converter/chat.converter';

const MAX_ITEMS = 600;

export const useAgentChat = (client: PanoramaClient | null, tileId: string) => {
  const [items, setItems] = React.useState<ChatItem[]>([]);
  const [live, setLive] = React.useState<LiveState | null>(null);
  const [status, setStatus] = React.useState<AgentStatus | null>(null);
  const [prompt, setPrompt] = React.useState<PermissionPrompt | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [loaded, setLoaded] = React.useState(false);

  React.useEffect(() => {
    if (!client) return;

    const onHistory = (history: ChatHistory) => {
      setError(null);
      setLoaded(true);
      setStatus(history.status);
      setPrompt(history.prompt ?? null);
      if (history.live !== undefined) setLive(history.live);
      if (history.reset) setItems(history.items);
      else if (history.items.length > 0) setItems((prev) => [...prev, ...history.items].slice(-MAX_ITEMS));
    };

    const onError = (e: Error) => setError(e.message);

    return client.watchChat(tileId, { onHistory, onLive: setLive, onError });
  }, [client, tileId]);

  const entries = React.useMemo(() => toChatEntries(items), [items]);
  const shownLive = React.useMemo(() => visibleLive(live, entries), [live, entries]);

  return { entries, live: shownLive, status, prompt, error, loaded };
};
