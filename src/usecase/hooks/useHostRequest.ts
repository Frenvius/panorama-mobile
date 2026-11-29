import type { PanoramaClient } from '~/adapter/transport/panorama.client';

import React from 'react';

import { ConnectionStatus } from '~/domain/enums/connection.enum';

export const useHostRequest = <T>(
  client: PanoramaClient | null,
  status: ConnectionStatus,
  method: string,
  params: Record<string, string>
) => {
  const [data, setData] = React.useState<T | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);
  const ready = client !== null && status === ConnectionStatus.Ready;
  const key = JSON.stringify(params);

  const refresh = React.useCallback(() => {
    if (!client || !ready) return;
    setLoading(true);
    client
      .request<T>(method, JSON.parse(key) as Record<string, string>)
      .then((next) => {
        setError(null);
        setData(next);
      })
      .catch((e: unknown) => setError(String(e)))
      .finally(() => setLoading(false));
  }, [client, ready, method, key]);

  React.useEffect(() => {
    refresh();
  }, [refresh]);

  return { data, setData, error, loading, refresh };
};
