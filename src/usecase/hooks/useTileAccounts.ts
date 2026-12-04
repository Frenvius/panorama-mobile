import type { Account, AccountList } from '~/domain/interfaces/account.interface';

import React from 'react';

import { ConnectionStatus } from '~/domain/enums/connection.enum';
import { useHostClient } from '~/usecase/hooks/useHostClient';

export const useTileAccounts = (hostId: string, agent: string | null) => {
  const { client, status } = useHostClient(hostId);
  const [accounts, setAccounts] = React.useState<Account[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [capVersion, setCapVersion] = React.useState(0);

  React.useEffect(() => {
    if (!client) return;
    return client.onCaps(() => setCapVersion((v) => v + 1));
  }, [client]);

  const hasCap = (client?.hasCap('accounts.switch') ?? false) && capVersion >= 0;
  const hasRenameCap = (client?.hasCap('accounts.rename') ?? false) && capVersion >= 0;

  const load = React.useCallback(async () => {
    if (!client || status !== ConnectionStatus.Ready || !hasCap || !agent) return;
    setLoading(true);
    try {
      const result = await client.request<AccountList>('accounts.list');
      setAccounts(result.accounts.filter((a) => a.agent === agent));
      setError(null);
    } catch (e: unknown) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  }, [client, status, hasCap, agent]);

  const switchAccount = React.useCallback(
    (tileId: string, ag: string, id: string) => {
      if (!client) return Promise.reject(new Error('not connected'));
      return client.request<{ restarted: boolean }>('accounts.switch', { tileId, agent: ag, id });
    },
    [client]
  );

  const renameAccount = React.useCallback(
    async (ag: string, id: string, label: string) => {
      if (!client || !hasRenameCap) throw new Error('not supported');
      await client.request<Record<string, never>>('accounts.rename', { agent: ag, id, label });
      await load();
    },
    [client, hasRenameCap, load]
  );

  return { accounts, loading, error, hasCap, hasRenameCap, load, switchAccount, renameAccount };
};
