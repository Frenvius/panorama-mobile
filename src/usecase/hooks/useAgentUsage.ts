import type { PanoramaClient } from '~/adapter/transport/panorama.client';
import type { UsageWindow } from '~/domain/interfaces/usage.interface';

import React from 'react';

import { usageConverter } from '~/usecase/converter/usage.converter';
import { ConnectionStatus } from '~/domain/enums/connection.enum';

export const useAgentUsage = (client: PanoramaClient | null, status: ConnectionStatus, tileId: string) => {
  const [data, setData] = React.useState<UsageWindow[] | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);
  const ready = client !== null && status === ConnectionStatus.Ready;

  const refresh = React.useCallback(
    (fresh = false) => {
      if (!client || !ready) return;
      setLoading(true);
      client
        .request<Record<string, unknown>>('agent.usage', { tileId, fresh })
        .then((raw) => {
          setError(null);
          setData(usageConverter(raw));
        })
        .catch((e: unknown) => setError(e instanceof Error ? e.message : String(e)))
        .finally(() => setLoading(false));
    },
    [client, ready, tileId]
  );

  const refreshFresh = React.useCallback(() => refresh(true), [refresh]);

  return { data, error, loading, refresh: refreshFresh };
};
