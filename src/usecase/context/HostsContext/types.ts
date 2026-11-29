import type React from 'react';
import type { PairedHost, PairingOffer } from '~/domain/interfaces/host.interface';
import type { PanoramaClient } from '~/adapter/transport/panorama.client';

export interface HostsContextValue {
  ready: boolean;
  hosts: PairedHost[];
  removeHost: (id: string) => void;
  renameHost: (id: string, name: string) => void;
  clientFor: (id: string) => PanoramaClient | null;
  pair: (offer: PairingOffer) => Promise<PairedHost>;
}

export interface HostsProviderProps {
  children: React.ReactNode;
}
