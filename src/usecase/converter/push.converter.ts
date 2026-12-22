import type { PushOpen, PushTile, PushTarget, PushPrompt } from '~/domain/interfaces/push.interface';

const OPEN_ACTION = 'open';

const text = (value: unknown): string => (typeof value === 'string' ? value : '');

export const toPushTarget = (open: PushOpen | null): PushTarget | null => {
  if (!open || open.action !== OPEN_ACTION) return null;
  const hostKey = text(open.data.hostKey);
  const tileId = text(open.data.tileId);
  if (!hostKey || !tileId) return null;
  return { id: open.id, hostKey, tileId, title: text(open.data.title), agent: text(open.data.agent) };
};

export const toPushTile = (id: string, data: Record<string, unknown>): PushTile | null => {
  const hostKey = text(data.hostKey);
  const tileId = text(data.tileId);
  return hostKey && tileId ? { id, hostKey, tileId } : null;
};

export const toPushPrompt = (open: PushOpen): PushPrompt | null => {
  const hostKey = text(open.data.hostKey);
  const tileId = text(open.data.tileId);
  const promptId = text(open.data.promptId);
  return hostKey && tileId && promptId ? { hostKey, tileId, promptId } : null;
};
