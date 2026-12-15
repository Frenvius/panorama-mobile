import React from 'react';

import { useHosts } from '~/usecase/context/HostsContext';
import { usePrefs } from '~/usecase/context/PrefsContext';

export const useActiveHost = () => {
  const { hosts } = useHosts();
  const { prefs, setPrefs } = usePrefs();

  const hostId = prefs.activeHostId && hosts.some((h) => h.id === prefs.activeHostId)
    ? prefs.activeHostId
    : hosts[0]?.id ?? null;

  const host = hosts.find((h) => h.id === hostId) ?? null;

  const setActiveHost = React.useCallback(
    (id: string) => setPrefs({ activeHostId: id }),
    [setPrefs]
  );

  return { host, hostId, setActiveHost };
};
