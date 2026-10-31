import type { RemoteTile, TileSnippet } from '~/domain/interfaces/tile.interface';

import { COLORS } from '~/usecase/util/constants';

const baseName = (path: string | null): string | null => path?.split(/[\\/]/).filter(Boolean).pop() ?? null;

const parentPath = (path: string | null): string | null => path?.replace(/[\\/][^\\/]+[\\/]?$/, '') || null;

const isShellPathTitle = (title: string): boolean => /\.(exe|cmd|bat)$/i.test(title) || /^([A-Za-z]:[\\/]|\/|~)/.test(title);

const tileActivityTitle = (tile: RemoteTile): string | null =>
  tile.title && !isShellPathTitle(tile.title) ? tile.title.trim() : null;

export const tileLabel = (tile: RemoteTile): string => {
  if (tile.kind !== 'terminal') return tileActivityTitle(tile) || baseName(tile.cwd) || tile.tileId;
  return baseName(tile.cwd) || tileActivityTitle(tile) || tile.tileId;
};

export const tileActivity = (tile: RemoteTile): string | null => {
  const activity = tileActivityTitle(tile);
  return activity && activity !== tileLabel(tile) ? activity : null;
};

export const tileLocation = (tile: RemoteTile): string | null => parentPath(tile.cwd)?.replace(/\\/g, '/') ?? null;

export const tileStatusBadge = (tile: RemoteTile): { label: string; color: string } | null => {
  if (!tile.alive) return { label: 'Exited', color: COLORS.dim };
  if (tile.status === 'waiting') return { label: 'Needs you', color: COLORS.warn };
  if (tile.status === 'busy') return { label: 'Working', color: COLORS.accent };
  return null;
};

export const tileMeta = (tile: RemoteTile): string => [tile.agent, tile.model, tile.branch].filter(Boolean).join(' · ');

export const tileDotColor = (tile: RemoteTile): string => {
  if (!tile.alive) return COLORS.dim;
  if (tile.status === 'waiting') return COLORS.warn;
  if (tile.status === 'busy') return COLORS.accent;
  return COLORS.ok;
};

export const snippetLines = (snippet: TileSnippet): { head: string | null; body: string } => {
  if ('cmd' in snippet) return { head: `$ ${snippet.cmd}`, body: snippet.text };
  return { head: null, body: snippet.role === 'user' ? `You: ${snippet.text}` : snippet.text };
};

export const hostSummary = (tiles: RemoteTile[]): string => {
  const terminals = tiles.filter((tile) => tile.kind === 'terminal');
  const waiting = terminals.filter((tile) => tile.status === 'waiting').length;
  const busy = terminals.filter((tile) => tile.status === 'busy').length;
  const parts = [`${terminals.length} ${terminals.length === 1 ? 'terminal' : 'terminals'}`];
  if (waiting > 0) parts.push(`${waiting} waiting`);
  if (busy > 0) parts.push(`${busy} working`);
  return parts.join(' · ');
};

export const terminalParams = (host: string, tile: RemoteTile) => ({
  host,
  kind: tile.kind,
  tile: tile.tileId,
  title: tileLabel(tile),
  agent: tile.agent ?? ''
});

export const tileFolders = (tiles: RemoteTile[]): string[] => [
  ...new Set(tiles.filter((tile) => tile.kind === 'terminal' && tile.cwd).map((tile) => tile.cwd as string))
];
