import type { RemoteTile, TileSnippet } from '~/domain/interfaces/tile.interface';

import { COLORS } from '~/usecase/util/constants';

const baseName = (path: string | null): string | null => path?.split(/[\\/]/).filter(Boolean).pop() ?? null;

export const tileLabel = (tile: RemoteTile): string => tile.title || baseName(tile.cwd) || tile.tileId;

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
