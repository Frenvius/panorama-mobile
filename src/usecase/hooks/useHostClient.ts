import type { PanoramaClient } from '~/adapter/transport/panorama.client';

import React from 'react';

import { useHosts } from '~/usecase/context/HostsContext';
import { ConnectionStatus } from '~/domain/enums/connection.enum';

export const useHostClient = (hostId: string) => {
  const { clientFor } = useHosts();
  const [client, setClient] = React.useState<PanoramaClient | null>(null);
  const [status, setStatus] = React.useState<ConnectionStatus>(ConnectionStatus.Idle);

  React.useEffect(() => {
    const next = clientFor(hostId);
    setClient(next);
    if (!next) return;
    next.start();
    return next.onStatus(setStatus);
  }, [clientFor, hostId]);

  return { client, status };
};
