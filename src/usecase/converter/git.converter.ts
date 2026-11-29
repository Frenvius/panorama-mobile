import type { DiffLineKind, GitStatus } from '~/domain/interfaces/git.interface';

import { COLORS } from '~/usecase/util/constants';

const STATUS_COLOR: Record<string, string> = {
  M: COLORS.warn,
  A: COLORS.ok,
  '?': COLORS.ok,
  D: COLORS.error,
  U: COLORS.error,
  R: COLORS.accent,
  C: COLORS.accent
};

export const statusColor = (status: string): string => STATUS_COLOR[status.trim()[0]] ?? COLORS.text;

export const splitPath = (path: string): { name: string; dir: string } => {
  const cut = path.lastIndexOf('/');
  return cut < 0 ? { name: path, dir: '' } : { name: path.slice(cut + 1), dir: path.slice(0, cut) };
};

export const trackLabel = (git: GitStatus): string => {
  if (!git.upstream) return 'No upstream';
  const counts = [git.ahead > 0 && `${git.ahead} ahead`, git.behind > 0 && `${git.behind} behind`].filter(Boolean);
  return counts.length > 0 ? `${git.upstream}, ${counts.join(', ')}` : `Up to date with ${git.upstream}`;
};

export const diffLineKind = (line: string): DiffLineKind => {
  if (line.startsWith('@@')) return 'hunk';
  if (line.startsWith('+++') || line.startsWith('---') || line.startsWith('diff ') || line.startsWith('index ')) return 'meta';
  if (line.startsWith('+')) return 'add';
  if (line.startsWith('-')) return 'del';
  return 'context';
};
