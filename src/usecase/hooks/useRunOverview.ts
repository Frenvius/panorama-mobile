import type { PanoramaClient } from '~/adapter/transport/panorama.client';
import type { RunKind, RunOverview } from '~/domain/interfaces/run.interface';

import React from 'react';

import { ConnectionStatus } from '~/domain/enums/connection.enum';

const POLL_MS = 2000;

export const useRunOverview = (client: PanoramaClient | null, status: ConnectionStatus, tileId: string) => {
  const [overview, setOverview] = React.useState<RunOverview | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const ready = client !== null && status === ConnectionStatus.Ready;

  const refresh = React.useCallback(() => {
    if (!client || !ready) return;
    client
      .request<RunOverview>('run.list', { tileId })
      .then((next) => {
        setError(null);
        setOverview(next);
      })
      .catch((e: unknown) => setError(String(e)));
  }, [client, ready, tileId]);

  React.useEffect(() => {
    refresh();
    const timer = setInterval(refresh, POLL_MS);
    return () => clearInterval(timer);
  }, [refresh]);

  const call = React.useCallback(
    (method: string, params: Record<string, unknown>) => {
      if (!client) return;
      client
        .request(method, { tileId, ...params })
        .then(refresh)
        .catch((e: unknown) => setError(String(e)));
    },
    [client, tileId, refresh]
  );

  const start = React.useCallback((cmd: string, kind: RunKind) => call('run.start', { cmd, kind }), [call]);

  const stop = React.useCallback((kind: RunKind) => call('run.stop', { kind }), [call]);

  return { overview, error, start, stop };
};
