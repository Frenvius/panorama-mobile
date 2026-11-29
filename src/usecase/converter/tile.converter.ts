import type { RemoteTile, TileGroup, TileGroupKind, TileSnippet } from '~/domain/interfaces/tile.interface';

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

export const tileFolders = (tiles: RemoteTile[]): string[] => [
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

export const tileContextLabel = (tile: RemoteTile, multiWorkspace: boolean): string | null => {
  const parts: string[] = [];
  if (tile.group?.title) parts.push(tile.group.title);
  if (multiWorkspace && tile.workspace?.name) parts.push(tile.workspace.name);
  return parts.length > 0 ? parts.join(' · ') : null;
};

export interface TileTab {
  key: string;
  count: number;
  label: string;
}

export const tileTabKey = (tile: RemoteTile): string | null => {
  if (!tile.workspace) return null;
  return `${tile.workspace.id}:${tile.workspace.tab}`;
};

export const listTileTabs = (tiles: RemoteTile[]): TileTab[] => {
  const nonWorkers = tiles.filter((t) => t.worker == null && t.workspace != null);
  const wsIds = new Set(nonWorkers.map((t) => t.workspace!.id));
  const multiWs = wsIds.size > 1;
  const order: string[] = [];
  const counts = new Map<string, number>();
  const labels = new Map<string, string>();
  for (const tile of nonWorkers) {
    const key = tileTabKey(tile)!;
    if (!order.includes(key)) {
      order.push(key);
      labels.set(key, multiWs ? `${tile.workspace!.name} · ${tile.workspace!.tab}` : tile.workspace!.tab);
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
  isFirstInWorkspace?: boolean;
  workspaceName?: string;
}

interface SplitOptions {
  query: string;
  showExited: boolean;
  sortMode?: SortMode;
  tabKey?: string | null;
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
  const wsTabCount = new Map<string, Set<string>>();
  const wsNames = new Map<string, string>();
  for (const tile of nonWorkerTiles) {
    if (!tile.workspace) continue;
    const { id, name, tab } = tile.workspace;
    if (!wsTabCount.has(id)) wsTabCount.set(id, new Set());
    wsTabCount.get(id)!.add(tab);
    wsNames.set(id, name);
  }

  const orderKey = (wsId: string, tab: string) => `${wsId}\0${tab}`;
  const wsTabOrder: string[] = [];

  type GroupEntry = { group: TileGroup | null; tiles: RemoteTile[] };
  type WsTabEntry = { wsId: string; tab: string; groups: Map<string, GroupEntry> };
  const wsTabGroups = new Map<string, WsTabEntry>();

  for (const tile of nonWorkerTiles) {
    if (!tile.workspace) continue;
    const { id, tab } = tile.workspace;
    const ok = orderKey(id, tab);
    if (!wsTabOrder.includes(ok)) wsTabOrder.push(ok);
    if (!wsTabGroups.has(ok)) wsTabGroups.set(ok, { wsId: id, tab, groups: new Map() });
    const entry = wsTabGroups.get(ok)!;
    const gKey = tile.group?.key ?? '__ungrouped__';
    if (!entry.groups.has(gKey)) entry.groups.set(gKey, { group: tile.group ?? null, tiles: [] });
    entry.groups.get(gKey)!.tiles.push(tile);
  }

  const sections: TileSection[] = [];

  for (const ok of wsTabOrder) {
    const { wsId, tab, groups } = wsTabGroups.get(ok)!;
    const multiTab = (wsTabCount.get(wsId)?.size ?? 1) > 1;
    const wsName = wsNames.get(wsId) ?? '';
    const headerLabel = multiTab ? `${wsName} · ${tab}` : wsName;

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
          key: `ws-${wsId}-${tab}-ungrouped`,
          title: headerLabel,
          data: filtered,
          groupKind: null,
          groupStatusLevel: groupStatusLevel(filtered),
          isFirstInWorkspace: firstGroup,
          workspaceName: undefined
        });
      } else {
        sections.push({
          key: `ws-${wsId}-${tab}-${gKey}`,
          title: group.title,
          data: filtered,
          groupKind: group.kind,
          groupStatusLevel: groupStatusLevel(filtered),
          isFirstInWorkspace: firstGroup,
          workspaceName: firstGroup ? headerLabel : undefined
        });
      }
      firstGroup = false;
    }
  }

  const otherTiles = nonWorkerTiles.filter((t) => !t.workspace);
  const otherFiltered = apply(sortByLastActivity(otherTiles));
  if (otherFiltered.length > 0) {
    sections.push({
      key: 'other',
      title: 'Other',
      data: otherFiltered,
      groupKind: null,
      groupStatusLevel: groupStatusLevel(otherFiltered),
      isFirstInWorkspace: false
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
  const { query, showExited, tabKey, pinnedIds, showFinishedWorkers, sortMode = 'projects' } = options;
  const searchWorkers = (items: RemoteTile[]) => searchTiles(items, query);
  const apply = (items: RemoteTile[]) => (showExited ? items : items.filter((t) => !isExitedTile(t)));
  const isPinned = (tile: RemoteTile) => Boolean(pinnedIds?.has(tile.tileId));

  const workerTiles = tiles.filter((t) => t.worker != null);
  const nonWorkerTiles = searchTiles(
    tiles.filter((t) => t.worker == null && (tabKey == null || tileTabKey(t) === tabKey)),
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
