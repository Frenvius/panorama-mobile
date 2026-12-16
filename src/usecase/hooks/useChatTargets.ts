import type { ChatEndpoint, ChatTarget } from '~/domain/interfaces/chat.interface';
import type { PanoramaClient } from '~/adapter/transport/panorama.client';
import type { ConnectionStatus } from '~/domain/enums/connection.enum';

import React from 'react';

import { useHostRequest } from '~/usecase/hooks/useHostRequest';
import { CHAT_AGENTS, agentLabel } from '~/usecase/util/constants';

export type ChatTargetOption = ChatTarget & { key: string; label: string };

const NO_PARAMS = {};

const BUILT_IN: ChatTargetOption[] = CHAT_AGENTS.map((agent) => ({ key: agent, label: agentLabel(agent), agent }));

export const useChatTargets = (client: PanoramaClient | null, status: ConnectionStatus): ChatTargetOption[] => {
  const { data } = useHostRequest<{ endpoints: ChatEndpoint[] }>(client, status, 'chat.endpoints', NO_PARAMS);
  return React.useMemo(() => {
    const custom = (data?.endpoints ?? []).map((e) => ({ key: `custom:${e.id}`, label: e.label, agent: 'custom' as const, model: e.id }));
    return [...BUILT_IN, ...custom];
  }, [data]);
};
