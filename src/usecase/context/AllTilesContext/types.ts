import type React from 'react';
import type { RemoteTile } from '~/domain/interfaces/tile.interface';
import type { ConnectionStatus } from '~/domain/enums/connection.enum';

export interface HostData {
  tiles: RemoteTile[];
  status: ConnectionStatus;
  unreadCount: number;
}

export interface AllTilesContextValue {
  byHost: Record<string, HostData>;
  hasUnread: boolean;
  markAllRead: (hostId: string) => void;
  markAllReadAll: () => void;
}

export interface AllTilesProviderProps {
  children: React.ReactNode;
}
