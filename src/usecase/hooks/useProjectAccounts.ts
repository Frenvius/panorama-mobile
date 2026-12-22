import type { PanoramaClient } from '~/adapter/transport/panorama.client';
import type { Account, AccountAgent, AccountList, ProjectAccounts } from '~/domain/interfaces/account.interface';

import React from 'react';

import { ConnectionStatus } from '~/domain/enums/connection.enum';

interface UseProjectAccountsParams {
  path: string;
  supported: boolean;
  status: ConnectionStatus;
  client: PanoramaClient | null;
}

interface LoadedAccounts {
  path: string;
  list: AccountList;
  project: ProjectAccounts;
}

export const useProjectAccounts = ({ path, client, status, supported }: UseProjectAccountsParams) => {
  const [loaded, setLoaded] = React.useState<LoadedAccounts | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [saving, setSaving] = React.useState(false);
  const requestRef = React.useRef(0);
  const ready = supported && status === ConnectionStatus.Ready;

  const load = React.useCallback(async () => {
    if (!client || !ready || !path) return;
    const request = ++requestRef.current;
    try {
      const [list, project] = await Promise.all([
        client.request<AccountList>('accounts.list'),
        client.request<ProjectAccounts>('accounts.project', { path })
      ]);
      if (request !== requestRef.current) return;
      setLoaded({ path, list, project });
      setError(null);
    } catch (e: unknown) {
      if (request === requestRef.current) setError(e instanceof Error ? e.message : String(e));
    }
  }, [client, ready, path]);

  const setAccount = async (agent: AccountAgent, id: string | null) => {
    if (!client) return;
    setSaving(true);
    try {
      await client.request('accounts.setProject', { path, agent, id });
      await load();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setSaving(false);
    }
  };

  const current = loaded?.path === path ? loaded : null;

  const accountsOf = (agent: AccountAgent): Account[] => current?.list.accounts.filter((account) => account.agent === agent) ?? [];

  const inheritedAccount = (agent: AccountAgent): Account | null => {
    const id = current?.project.inherited[agent] ?? (agent === 'antigravity' ? null : current?.list.defaults[agent]);
    return accountsOf(agent).find((account) => account.id === id) ?? null;
  };

  return { load, error, saving, setAccount, accountsOf, inheritedAccount, own: current?.project.own ?? null };
};
