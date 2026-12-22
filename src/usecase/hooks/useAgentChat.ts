import type { PanoramaClient } from '~/adapter/transport/panorama.client';
import type { ChatItem, LiveState, ChatContext, AgentPrompt, AgentStatus, ChatHistory, PromptAnswer, QueuedMessage } from '~/domain/interfaces/chat.interface';

import React from 'react';

import { AGENT_KEYS } from '~/usecase/util/constants';
import { toChatEntries, visibleLive, toAgentPrompt, appendChatItems } from '~/usecase/converter/chat.converter';

const MAX_ITEMS = 600;
const HOOK_LABEL_DELAY_MS = 1000;

const legacyKey = (answer: PromptAnswer) => ('action' in answer && answer.action === 'allow' ? AGENT_KEYS.allow : AGENT_KEYS.deny);

export const useAgentChat = (client: PanoramaClient | null, tileId: string) => {
  const [items, setItems] = React.useState<ChatItem[]>([]);
  const [live, setLive] = React.useState<LiveState | null>(null);
  const [status, setStatus] = React.useState<AgentStatus | null>(null);
  const [prompt, setPrompt] = React.useState<AgentPrompt | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [loaded, setLoaded] = React.useState(false);
  const [model, setModel] = React.useState<string | null>(null);
  const [effort, setEffort] = React.useState<string | null>(null);
  const [context, setContext] = React.useState<ChatContext | null>(null);
  const [compacting, setCompacting] = React.useState(false);
  const [hook, setHook] = React.useState<string | null>(null);
  const [slowHook, setSlowHook] = React.useState<string | null>(null);
  const [queue, setQueue] = React.useState<QueuedMessage[]>([]);

  React.useEffect(() => {
    if (!client) return;

    const onHistory = (history: ChatHistory) => {
      setError(null);
      setLoaded(true);
      setStatus(history.status);
      setPrompt(toAgentPrompt(history.prompt));
      if (history.live !== undefined) setLive(history.live);
      if (history.model !== undefined) setModel(history.model ?? null);
      if (history.effort !== undefined) setEffort(history.effort ?? null);
      if (history.context !== undefined) setContext(history.context ?? null);
      if (history.compacting !== undefined) setCompacting(history.compacting ?? false);
      if (history.hook !== undefined) setHook(history.hook ?? null);
      if (history.queue !== undefined) setQueue(history.queue);
      if (history.reset) setItems(appendChatItems([], history.items));
      else if (history.items.length > 0) setItems((prev) => appendChatItems(prev, history.items).slice(-MAX_ITEMS));
    };

    const onError = (e: Error) => setError(e.message);

    return client.watchChat(tileId, { onHistory, onLive: setLive, onError });
  }, [client, tileId]);

  React.useEffect(() => {
    setSlowHook(null);
    if (!hook) return;
    const timer = setTimeout(() => setSlowHook(hook), HOOK_LABEL_DELAY_MS);
    return () => clearTimeout(timer);
  }, [hook]);

  const answer = React.useCallback(
    async (target: AgentPrompt, value: PromptAnswer) => {
      if (!client) throw new Error('not connected');
      if (!target.id) await client.request('term.input', { tileId, data: legacyKey(value) });
      else await client.request('agent.answer', { tileId, promptId: target.id, answer: value });
    },
    [client, tileId]
  );

  const entries = React.useMemo(() => toChatEntries(items), [items]);
  const shownLive = React.useMemo(() => visibleLive(live, entries), [live, entries]);
  const busy = status !== 'waiting' && (status === 'busy' || shownLive !== null || compacting);

  return { entries, live: shownLive, status, prompt, error, loaded, busy, compacting, hook: slowHook, answer, model, effort, context, queue };
};

export type AgentChatState = ReturnType<typeof useAgentChat>;
