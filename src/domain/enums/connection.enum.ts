export const ConnectionStatus = {
  Idle: 'idle',
  Ready: 'ready',
  Denied: 'denied',
  Offline: 'offline',
  Connecting: 'connecting'
} as const;

export type ConnectionStatus = (typeof ConnectionStatus)[keyof typeof ConnectionStatus];
