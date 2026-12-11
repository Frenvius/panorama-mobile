import type { SortMode } from '~/usecase/converter/tile.converter';

import React from 'react';

import { readJson, writeJson } from '~/adapter/storage/secure.storage';

interface StoredTileView {
  spaceKey?: string | null;
  tabKey?: string | null;
  collapsed: string[];
  sortMode?: SortMode;
  showExited?: boolean;
}

interface TileView {
  sortMode: SortMode;
  showExited: boolean;
  spaceKey: string | null;
  collapsed: Set<string>;
}

const DEFAULT_VIEW: TileView = { spaceKey: null, collapsed: new Set(), sortMode: 'projects', showExited: false };

const sanitizeHostId = (id: string): string => id.replace(/[^A-Za-z0-9._-]/g, '_');

export const useTileView = (hostId: string) => {
  const storageKey = `tileView.${sanitizeHostId(hostId)}`;
  const [loaded, setLoaded] = React.useState(false);
  const [view, setView] = React.useState<TileView>(DEFAULT_VIEW);

  React.useEffect(() => {
    readJson<StoredTileView>(storageKey)
      .then((stored) => {
        if (!stored) return;
        setView({
          spaceKey: stored.spaceKey !== undefined ? (stored.spaceKey ?? null) : (stored.tabKey ?? null),
          collapsed: new Set(stored.collapsed ?? []),
          sortMode: stored.sortMode ?? 'projects',
          showExited: stored.showExited ?? false
        });
      })
      .catch((e) => console.warn('useTileView read error', e))
      .finally(() => setLoaded(true));
  }, [storageKey]);

  const update = (patch: Partial<TileView>) => {
    if (!loaded) return;
    const next = { ...view, ...patch };
    setView(next);
    const stored: StoredTileView = {
      spaceKey: next.spaceKey,
      sortMode: next.sortMode,
      showExited: next.showExited,
      collapsed: [...next.collapsed]
    };
    writeJson(storageKey, stored).catch((e) => console.warn('useTileView write error', e));
  };

  const selectSpace = (spaceKey: string | null) => update({ spaceKey });

  const selectSortMode = (sortMode: SortMode) => update({ sortMode });

  const toggleShowExited = () => update({ showExited: !view.showExited });

  const toggleCollapsed = (sectionKey: string) => {
    const collapsed = new Set(view.collapsed);
    if (collapsed.has(sectionKey)) collapsed.delete(sectionKey);
    else collapsed.add(sectionKey);
    update({ collapsed });
  };

  const setGroupsCollapsed = (sectionKeys: string[], value: boolean) => {
    const collapsed = new Set(view.collapsed);
    for (const key of sectionKeys) {
      if (value) collapsed.add(key);
      else collapsed.delete(key);
    }
    update({ collapsed });
  };

  return { ...view, selectSpace, selectSortMode, toggleShowExited, toggleCollapsed, setGroupsCollapsed };
};
