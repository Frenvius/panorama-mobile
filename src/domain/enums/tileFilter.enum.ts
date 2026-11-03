export const TileFilter = {
  All: 'all',
  Idle: 'idle',
  Busy: 'busy',
  Exited: 'exited',
  Waiting: 'waiting'
} as const;

export type TileFilter = (typeof TileFilter)[keyof typeof TileFilter];
