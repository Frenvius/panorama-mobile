import type { PushOpen, PushTarget } from '~/domain/interfaces/push.interface';

const text = (value: unknown): string => (typeof value === 'string' ? value : '');

export const toPushTarget = (open: PushOpen | null): PushTarget | null => {
  if (!open) return null;
  const hostKey = text(open.data.hostKey);
  const tileId = text(open.data.tileId);
  if (!hostKey || !tileId) return null;
  return { id: open.id, hostKey, tileId, title: text(open.data.title), agent: text(open.data.agent) };
};
