import type { ConversationEntry } from '~/domain/interfaces/conversation.interface';

import { relativeTime } from '~/usecase/converter/tile.converter';

export const relativeTimeAgo = (ms: number | null | undefined, now = Date.now()): string => {
  const label = relativeTime(ms, now);
  if (!label) return '';
  return label === 'now' ? 'just now' : `${label} ago`;
};

export const matchConversations = (entries: ConversationEntry[], query: string): ConversationEntry[] => {
  const needle = query.trim().toLowerCase();
  if (!needle) return entries;
  return entries.filter((entry) => entry.title.toLowerCase().includes(needle));
};
