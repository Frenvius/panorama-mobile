import type { RemoteTile, TileSnippet } from '~/domain/interfaces/tile.interface';

import { COLORS } from '~/usecase/util/constants';
import { TileFilter } from '~/domain/enums/tileFilter.enum';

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

const shortLocation = (tile: RemoteTile): string | null =>
  parentPath(tile.cwd)?.split(/[\\/]/).filter(Boolean).slice(-2).join('/') || null;

export const tileStatusBadge = (tile: RemoteTile): { label: string; color: string } | null => {
  if (!tile.alive) return { label: 'Exited', color: COLORS.dim };
  if (tile.status === 'waiting') return { label: 'Needs you', color: COLORS.warn };
  if (tile.status === 'busy') return { label: 'Working', color: COLORS.accent };
  return null;
};

export const tileSubtitle = (tile: RemoteTile): string =>
  [shortLocation(tile), tile.agent, tile.model, tile.branch].filter(Boolean).join(' · ');

export const tileIcon = (tile: RemoteTile): 'terminal' | 'play' | 'package' => {
  if (tile.kind === 'run') return 'play';
  if (tile.kind === 'build') return 'package';
  return 'terminal';
};

export const tileDotColor = (tile: RemoteTile): string => {
  if (!tile.alive) return COLORS.faint;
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

export const tileState = (tile: RemoteTile): TileFilter => {
  if (!tile.alive) return TileFilter.Exited;
  if (tile.status === 'waiting') return TileFilter.Waiting;
  if (tile.status === 'busy') return TileFilter.Busy;
  return TileFilter.Idle;
};

const matchesQuery = (tile: RemoteTile, query: string): boolean =>
  [tileLabel(tile), tile.title, tile.cwd, tile.agent, tile.model, tile.branch]
    .filter(Boolean)
    .some((field) => (field as string).toLowerCase().includes(query));

export const filterTiles = (tiles: RemoteTile[], filter: TileFilter, query: string): RemoteTile[] => {
  const needle = query.trim().toLowerCase();
  return tiles.filter(
    (tile) => (filter === TileFilter.All || tileState(tile) === filter) && (!needle || matchesQuery(tile, needle))
  );
};

export const sortByLastActivity = (tiles: RemoteTile[]): RemoteTile[] =>
  [...tiles].sort(
    (a, b) => (b.lastActivity ?? 0) - (a.lastActivity ?? 0) || tileLabel(a).localeCompare(tileLabel(b))
  );

export const relativeTime = (ms: number | null | undefined, now: number): string | null => {
  if (!ms) return null;
  const minutes = Math.floor((now - ms) / 60000);
  if (minutes < 1) return 'now';
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h`;
  return `${Math.floor(hours / 24)}d`;
};

export const countTilesByState =(tiles: RemoteTile[]): Record<TileFilter, number> => {
  const counts: Record<TileFilter, number> = { all: tiles.length, idle: 0, busy: 0, exited: 0, waiting: 0 };
  tiles.forEach((tile) => counts[tileState(tile)]++);
  return counts;
};

export const tileFolders =(tiles: RemoteTile[]): string[] => [
  ...new Set(tiles.filter((tile) => tile.kind === 'terminal' && tile.cwd).map((tile) => tile.cwd as string))
];

export const folderLabel = (path: string): { name: string; parent: string | null } => ({
  name: baseName(path) ?? path,
  parent: parentPath(path)
});

export const matchFolders = (folders: string[], query: string): string[] => {
  const needle = query.trim().toLowerCase();
  if (!needle) return folders;
  return folders.filter((path) => path.toLowerCase().includes(needle));
};
