import type { HostsContextValue, HostsProviderProps } from './types';
import type { PairedHost, PairingOffer, DeviceIdentity } from '~/domain/interfaces/host.interface';

import React from 'react';
import Constants from 'expo-constants';
import { AppState, Platform } from 'react-native';

import { hostsService } from '~/usecase/service/hosts';
import { hostIdFromKey } from '~/usecase/util/pairingUtils';
import { configurePush, loadPushToken } from '~/adapter/push/push.notifications';
import { pairWithOffer, PanoramaClient } from '~/adapter/transport/panorama.client';

const HostsContext = React.createContext<HostsContextValue | null>(null);

const deviceName = (): string => Constants.deviceName ?? `${Platform.OS} phone`;

export const HostsProvider = ({ children }: HostsProviderProps) => {
  const [hosts, setHosts] = React.useState<PairedHost[]>([]);
  const [identity, setIdentity] = React.useState<DeviceIdentity | null>(null);
  const [pushToken, setPushToken] = React.useState<string | null>(null);
  const clients = React.useRef(new Map<string, PanoramaClient>());

  React.useEffect(() => {
    void Promise.all([hostsService.loadIdentity(), hostsService.loadHosts()]).then(([loadedIdentity, loadedHosts]) => {
      setIdentity(loadedIdentity);
      setHosts(loadedHosts);
    });
  }, []);

  React.useEffect(() => {
    configurePush();
    loadPushToken()
      .then(setPushToken)
      .catch((error: Error) => console.warn(`push notifications off: ${error.message}`));
  }, []);

  React.useEffect(() => {
    if (!pushToken) return;
    for (const client of clients.current.values()) client.setPushToken(pushToken);
  }, [pushToken]);

  React.useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state !== 'active') return;
      for (const client of clients.current.values()) client.reconnectNow();
    });
    return () => sub.remove();
  }, []);

  const updateHosts = React.useCallback((next: (prev: PairedHost[]) => PairedHost[]) => {
    setHosts((prev) => {
      const updated = next(prev);
      void hostsService.saveHosts(updated);
      return updated;
    });
  }, []);

  const dropClient = (id: string) => {
    clients.current.get(id)?.stop();
    clients.current.delete(id);
  };

  const pair = React.useCallback(
    async (offer: PairingOffer): Promise<PairedHost> => {
      if (!identity) throw new Error('device identity not ready');
      const paired = await pairWithOffer(offer, identity, deviceName());
      const host: PairedHost = { ...paired, id: hostIdFromKey(paired.serverKey) };
      dropClient(host.id);
      updateHosts((prev) => [...prev.filter((h) => h.id !== host.id), { ...host, displayName: prev.find((h) => h.id === host.id)?.displayName }]);
      return host;
    },
    [identity, updateHosts]
  );

  const removeHost = React.useCallback(
    (id: string) => {
      dropClient(id);
      updateHosts((prev) => prev.filter((h) => h.id !== id));
    },
    [updateHosts]
  );

  const renameHost = React.useCallback((id: string, name: string) => {
    updateHosts((prev) => prev.map((host) => host.id === id ? { ...host, displayName: name.trim() || undefined } : host));
  }, [updateHosts]);

  const clientFor = React.useCallback(
    (id: string): PanoramaClient | null => {
      const existing = clients.current.get(id);
      if (existing) return existing;
      const host = hosts.find((h) => h.id === id);
      if (!host || !identity) return null;
      const client = new PanoramaClient(host, identity);
      if (pushToken) client.setPushToken(pushToken);
      client.onAddresses((addresses) => updateHosts((prev) => prev.map((h) => (h.id === id ? { ...h, addresses } : h))));
      clients.current.set(id, client);
      return client;
    },
    [hosts, identity, pushToken, updateHosts]
  );

  const value = React.useMemo(
    () => ({ hosts, pair, removeHost, renameHost, clientFor, ready: identity !== null }),
    [hosts, pair, removeHost, renameHost, clientFor, identity]
  );

  return <HostsContext.Provider value={value}>{children}</HostsContext.Provider>;
};

export const useHosts = () => {
  const context = React.useContext(HostsContext);
  if (!context) throw new Error('useHosts must be used inside HostsProvider');
  return context;
};
