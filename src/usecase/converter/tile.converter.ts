import type { RemoteTile, TileGroup, TileSnippet, TileGroupKind, BackgroundItem } from '~/domain/interfaces/tile.interface';

import { COLORS } from '~/usecase/util/constants';

export type SortMode = 'projects' | 'recent' | 'attention';

const baseName = (path: string | null): string | null => path?.split(/[\\/]/).filter(Boolean).pop() ?? null;

const parentPath = (path: string | null): string | null => path?.replace(/[\\/][^\\/]+[\\/]?$/, '') || null;

const isShellPathTitle = (title: string): boolean => /\.(exe|cmd|bat)$/i.test(title) || /^([A-Za-z]:[\\/]|\/|~)/.test(title);

const tileActivityTitle = (tile: RemoteTile): string | null =>
  tile.title && !isShellPathTitle(tile.title) ? tile.title.trim() : null;

export const tileLabel = (tile: RemoteTile): string => {
  if (tile.worker) return tile.worker.taskTitle || tileActivityTitle(tile) || baseName(tile.cwd) || tile.tileId;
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
  if (tile.kind === 'canvas') return null;
  if (tile.dormant) return { label: 'Sleeping', color: COLORS.faint };
  if (!tile.alive) return { label: 'Exited', color: COLORS.dim };
  if (tile.status === 'waiting') return { label: 'Needs you', color: COLORS.warn };
  if (tile.status === 'busy') return { label: 'Working', color: COLORS.accent };
  return null;
};

export const tileSubtitle = (tile: RemoteTile): string => {
  if (tile.worker) return tile.worker.runTitle;
  if (tile.kind === 'canvas') return baseName(tile.filePath ?? null) ?? shortLocation(tile) ?? '';
  return [shortLocation(tile), tile.agent, tile.model, tile.branch].filter(Boolean).join(' · ');
};

export const shortModel = (model: string): string => model.replace(/^claude-/, '');

export const tileRowSubtitle = (tile: RemoteTile): string => {
  if (tile.worker || tile.kind === 'canvas') return tileSubtitle(tile);
  if (tile.model) return shortModel(tile.model);
  return tile.agent ?? shortLocation(tile) ?? '';
};

export const tileIcon = (tile: RemoteTile): string => {
  if (tile.type === 'note') return 'file-text';
  if (tile.type === 'code') return 'code';
  if (tile.type === 'editor') return 'edit-3';
  if (tile.type === 'orch') return 'layout';
  if (tile.type === 'image') return 'image';
  if (tile.type === 'graph') return 'bar-chart-2';
  if (tile.type === 'browser') return 'globe';
  if (tile.kind === 'run') return 'play';
  if (tile.kind === 'build') return 'package';
  if (tile.kind === 'chat') return 'message-circle';
  return 'terminal';
};

export const tileGroupIcon = (kind: TileGroupKind): string => {
  if (kind === 'frame') return 'square';
  if (kind === 'path') return 'folder';
  return 'more-horizontal';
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

export const isExitedTile = (tile: RemoteTile): boolean => tile.kind !== 'canvas' && !tile.alive && !tile.dormant;

const matchesQuery = (tile: RemoteTile, query: string): boolean =>
  [tileLabel(tile), tile.title, tile.cwd, tile.agent, tile.model, tile.branch]
    .filter(Boolean)
    .some((field) => (field as string).toLowerCase().includes(query));

export const searchTiles = (tiles: RemoteTile[], query: string): RemoteTile[] => {
  const needle = query.trim().toLowerCase();
  return needle ? tiles.filter((tile) => matchesQuery(tile, needle)) : tiles;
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

export const tileBackgroundWork = (tile: RemoteTile): BackgroundItem[] => {
  const agents: BackgroundItem[] = (tile.subagents ?? []).map((agent) => ({
    key: `agent-${agent.id}`,
    kind: 'agent',
    label: agent.description || agent.type || 'Subagent',
    detail: [agent.type, agent.tool].filter(Boolean).join(' · ') || null,
    startedAt: agent.startedAt ?? null
  }));
  const shells: BackgroundItem[] = (tile.shells ?? []).map((shell) => ({
    key: `shell-${shell.id}`,
    kind: 'shell',
    label: shell.description || shell.command,
    detail: shell.description ? shell.command : null,
    startedAt: shell.startedAt ?? null
  }));
  return [...agents, ...shells];
};

const countLabel = (count: number, singular: string, plural: string): string | null =>
  count > 0 ? `${count} ${count === 1 ? singular : plural}` : null;

export const backgroundSummary = (items: BackgroundItem[]): string | null => {
  const agents = items.filter((item) => item.kind === 'agent').length;
  const parts = [countLabel(agents, 'agent', 'agents'), countLabel(items.length - agents, 'shell', 'shells')];
  return parts.filter(Boolean).join(', ') || null;
};

const normalizeFolder = (path: string): string => path.replace(/\\/g, '/').replace(/\/+$/, '');

export const sameFolder = (a: string | null | undefined, b: string | null | undefined): boolean =>
  Boolean(a && b) && normalizeFolder(a!).toLowerCase() === normalizeFolder(b!).toLowerCase();

export const tileFolders = (tiles: RemoteTile[]): string[] => {
  const latest = new Map<string, { folder: string; usedAt: number }>();
  for (const tile of tiles) {
    if (tile.worker || !tile.cwd || (tile.kind !== 'terminal' && tile.kind !== 'chat')) continue;
    const folder = normalizeFolder(tile.cwd);
    const key = folder.toLowerCase();
    const usedAt = tile.lastActivity ?? 0;
    const seen = latest.get(key);
    if (!seen || usedAt > seen.usedAt) latest.set(key, { folder, usedAt });
  }
  return [...latest.values()].sort((a, b) => b.usedAt - a.usedAt).map((entry) => entry.folder);
};

export const folderLabel = (path: string): { name: string; parent: string | null } => ({
  name: baseName(path) ?? path,
  parent: parentPath(path)
});

export const matchFolders = (folders: string[], query: string): string[] => {
  const needle = query.trim().toLowerCase();
  if (!needle) return folders;
  return folders.filter((path) => path.toLowerCase().includes(needle));
};

export const trimTrailingSeparator = (path: string): string =>
  /^[A-Za-z]:[\\/]$|^\/$/.test(path) ? path : path.replace(/[\\/]+$/, '');

export const pathSeparator = (path: string): string => (path.includes('\\') ? '\\' : '/');

export const tileContextLabel = (tile: RemoteTile, multiSpace: boolean): string | null => {
  const parts: string[] = [];
  if (tile.group?.title) parts.push(tile.group.title);
  if (multiSpace && tile.space?.name) parts.push(tile.space.name);
  return parts.length > 0 ? parts.join(' · ') : null;
};

export interface TileSpaceOption {
  key: string;
  count: number;
  label: string;
}

export const tileSpaceKey = (tile: RemoteTile): string | null => tile.space?.id ?? null;

export const listTileSpaces = (tiles: RemoteTile[]): TileSpaceOption[] => {
  const order: string[] = [];
  const counts = new Map<string, number>();
  const labels = new Map<string, string>();
  for (const tile of tiles) {
    if (tile.worker != null || !tile.space) continue;
    const key = tile.space.id;
    if (!order.includes(key)) {
      order.push(key);
      labels.set(key, tile.space.name);
      counts.set(key, 0);
    }
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return order.map((key) => ({ key, label: labels.get(key)!, count: counts.get(key)! }));
};

export interface TileSection {
  key: string;
  title: string;
  data: RemoteTile[];
  isWorkerSection?: boolean;
  collapsedCount?: number;
  runningWorkerCount?: number;
  groupKind?: TileGroupKind | null;
  groupStatusLevel?: 'alert' | 'busy' | null;
  isFirstInSpace?: boolean;
  spaceName?: string;
}

interface SplitOptions {
  query: string;
  showExited: boolean;
  sortMode?: SortMode;
  spaceKey?: string | null;
  pinnedIds?: Set<string>;
  showFinishedWorkers: boolean;
}

interface SplitResult {
  hasWorkers: boolean;
  exitedCount: number;
  sections: TileSection[];
  runningWorkerCount: number;
  workerSections: TileSection[];
}

const groupStatusLevel = (tiles: RemoteTile[]): 'alert' | 'busy' | null => {
  if (tiles.some((t) => t.status === 'waiting')) return 'alert';
  if (tiles.some((t) => t.status === 'busy')) return 'busy';
  return null;
};

const buildProjectsSections = (
  nonWorkerTiles: RemoteTile[],
  apply: (items: RemoteTile[]) => RemoteTile[]
): TileSection[] => {
  const spaceOrder: string[] = [];
  const spaceNames = new Map<string, string>();

  type GroupEntry = { group: TileGroup | null; tiles: RemoteTile[] };
  const spaceGroups = new Map<string, Map<string, GroupEntry>>();

  for (const tile of nonWorkerTiles) {
    if (!tile.space) continue;
    const { id, name } = tile.space;
    if (!spaceOrder.includes(id)) spaceOrder.push(id);
    spaceNames.set(id, name);
    if (!spaceGroups.has(id)) spaceGroups.set(id, new Map());
    const groups = spaceGroups.get(id)!;
    const gKey = tile.group?.key ?? '__ungrouped__';
    if (!groups.has(gKey)) groups.set(gKey, { group: tile.group ?? null, tiles: [] });
    groups.get(gKey)!.tiles.push(tile);
  }

  const sections: TileSection[] = [];

  for (const spaceId of spaceOrder) {
    const groups = spaceGroups.get(spaceId)!;
    const spaceName = spaceNames.get(spaceId) ?? '';

    const sortedGroups = [...groups.entries()].sort(([, a], [, b]) => {
      const ai = a.group?.index ?? 9999;
      const bi = b.group?.index ?? 9999;
      return ai - bi;
    });

    let firstGroup = true;
    for (const [gKey, { group, tiles }] of sortedGroups) {
      const orderedTiles = [...tiles].sort((a, b) => {
        const ao = a.order ?? 9999;
        const bo = b.order ?? 9999;
        if (ao !== bo) return ao - bo;
        return (b.lastActivity ?? 0) - (a.lastActivity ?? 0);
      });
      const filtered = apply(orderedTiles);
      if (filtered.length === 0) continue;

      if (!group) {
        sections.push({
          key: `space-${spaceId}-ungrouped`,
          title: spaceName,
          data: filtered,
          groupKind: null,
          groupStatusLevel: groupStatusLevel(filtered),
          isFirstInSpace: firstGroup
        });
      } else {
        sections.push({
          key: `space-${spaceId}-${gKey}`,
          title: group.title,
          data: filtered,
          groupKind: group.kind,
          groupStatusLevel: groupStatusLevel(filtered),
          isFirstInSpace: firstGroup,
          spaceName: firstGroup ? spaceName : undefined
        });
      }
      firstGroup = false;
    }
  }

  const otherTiles = nonWorkerTiles.filter((t) => !t.space);
  const otherFiltered = apply(sortByLastActivity(otherTiles));
  if (otherFiltered.length > 0) {
    sections.push({
      key: 'other',
      title: 'Other',
      data: otherFiltered,
      groupKind: null,
      groupStatusLevel: groupStatusLevel(otherFiltered),
      isFirstInSpace: false
    });
  }

  return sections;
};

const buildRecentSections = (
  nonWorkerTiles: RemoteTile[],
  apply: (items: RemoteTile[]) => RemoteTile[]
): TileSection[] => {
  const sorted = sortByLastActivity(apply(nonWorkerTiles));
  if (sorted.length === 0) return [];
  return [{ key: 'recent', title: '', data: sorted }];
};

const buildAttentionSections = (
  nonWorkerTiles: RemoteTile[],
  apply: (items: RemoteTile[]) => RemoteTile[]
): TileSection[] => {
  const active = apply(nonWorkerTiles).filter((t) => t.alive && (t.status === 'waiting' || t.status === 'busy'));
  const ranked = [...active].sort((a, b) => {
    const rank = (t: RemoteTile) => (t.status === 'waiting' ? 0 : 1);
    const r = rank(a) - rank(b);
    if (r !== 0) return r;
    return (b.lastActivity ?? 0) - (a.lastActivity ?? 0);
  });
  if (ranked.length === 0) return [];
  return [{ key: 'attention', title: '', data: ranked }];
};

export const splitTileSections = (tiles: RemoteTile[], options: SplitOptions): SplitResult => {
  const { query, showExited, spaceKey, pinnedIds, showFinishedWorkers, sortMode = 'projects' } = options;
  const searchWorkers = (items: RemoteTile[]) => searchTiles(items, query);
  const apply = (items: RemoteTile[]) => (showExited ? items : items.filter((t) => !isExitedTile(t)));
  const isPinned = (tile: RemoteTile) => Boolean(pinnedIds?.has(tile.tileId));

  const workerTiles = tiles.filter((t) => t.worker != null);
  const nonWorkerTiles = searchTiles(
    tiles.filter((t) => t.worker == null && (spaceKey == null || tileSpaceKey(t) === spaceKey)),
    query
  );
  const exitedCount = nonWorkerTiles.filter(isExitedTile).length;

  const runningWorkers = workerTiles.filter((t) => t.worker!.status === 'running');
  const visibleWorkers = showFinishedWorkers ? workerTiles : runningWorkers;
  const runningWorkerCount = runningWorkers.length;

  const pinnedTiles = sortByLastActivity([
    ...apply(nonWorkerTiles.filter(isPinned)),
    ...searchWorkers(visibleWorkers.filter(isPinned))
  ]);
  const unpinnedNonWorkers = nonWorkerTiles.filter((t) => !isPinned(t));
  const unpinnedWorkers = visibleWorkers.filter((t) => !isPinned(t));

  let sections: TileSection[];
  if (sortMode === 'recent') {
    sections = buildRecentSections(unpinnedNonWorkers, apply);
  } else if (sortMode === 'attention') {
    sections = buildAttentionSections(unpinnedNonWorkers, apply);
  } else {
    sections = buildProjectsSections(unpinnedNonWorkers, apply);
  }

  if (pinnedTiles.length > 0) {
    sections = [{ key: 'pinned', title: 'Pinned', data: pinnedTiles }, ...sections];
  }

  const runOrder: string[] = [];
  const runMap = new Map<string, { title: string; tiles: RemoteTile[] }>();
  for (const tile of unpinnedWorkers) {
    const { runId, runTitle } = tile.worker!;
    if (!runOrder.includes(runId)) runOrder.push(runId);
    if (!runMap.has(runId)) runMap.set(runId, { title: runTitle, tiles: [] });
    runMap.get(runId)!.tiles.push(tile);
  }

  const workerSections: TileSection[] = [];
  for (const runId of runOrder) {
    const run = runMap.get(runId)!;
    const filtered = searchWorkers(run.tiles);
    if (filtered.length > 0) {
      workerSections.push({ key: `run-${runId}`, title: run.title, data: filtered, isWorkerSection: true });
    }
  }

  return { sections, workerSections, runningWorkerCount, exitedCount, hasWorkers: workerTiles.length > 0 };
};
