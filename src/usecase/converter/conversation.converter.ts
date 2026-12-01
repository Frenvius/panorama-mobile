import { relativeTime } from '~/usecase/converter/tile.converter';

export const relativeTimeAgo = (ms: number | null | undefined, now = Date.now()): string => {
  const label = relativeTime(ms, now);
  if (!label) return '';
  return label === 'now' ? 'just now' : `${label} ago`;
};
