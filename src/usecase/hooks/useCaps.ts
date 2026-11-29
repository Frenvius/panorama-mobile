import React from 'react';

import { useHostClient } from '~/usecase/hooks/useHostClient';

export const useCaps = (hostId: string) => {
  const { client } = useHostClient(hostId);
  const [, setVersion] = React.useState(0);

  React.useEffect(() => {
    if (!client) return;
    const unsubscribe = client.onCaps(() => setVersion((version) => version + 1));
    setVersion((version) => version + 1);
    return unsubscribe;
  }, [client]);

  return { has: (method: string) => client?.hasCap(method) ?? false };
};
