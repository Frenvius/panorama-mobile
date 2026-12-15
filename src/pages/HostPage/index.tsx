import type { TileSection } from '~/usecase/converter/tile.converter';
import type { RemoteTile } from '~/domain/interfaces/tile.interface';

import React from 'react';
import { Alert } from 'react-native';
import type { PushPrefs } from '~/domain/interfaces/push.interface';
import { View, Text, SectionList, RefreshControl } from 'react-native';
import { Stack, useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import pageStyles from '~/styles/page.styles';
import TileRow from '~/components/Tiles/TileRow';
import SpacePicker from '~/components/Tiles/SpacePicker';
import IconButton from '~/components/commons/IconButton';
import StatusDot from '~/components/commons/StatusDot';
import TileSearch from '~/components/Tiles/TileSearch';
import SectionHeader from '~/components/Tiles/SectionHeader';
import SortModeTabs from '~/components/Tiles/SortModeTabs';
import ExitedToggle from '~/components/Tiles/ExitedToggle';
import WorkersToggle from '~/components/Tiles/WorkersToggle';
import CollapseAllButton from '~/components/Tiles/CollapseAllButton';
import TileActionSheet from '~/components/Tiles/TileActionSheet';
import GroupSectionHeader from '~/components/Tiles/GroupSectionHeader';
import { COLORS } from '~/usecase/util/constants';
import { useCaps } from '~/usecase/hooks/useCaps';
import { wave2Service } from '~/usecase/service/wave2';
import { useTiles } from '~/usecase/hooks/useTiles';
import { useTileView } from '~/usecase/hooks/useTileView';
import { useTileState } from '~/usecase/hooks/useTileState';
import { useHostClient } from '~/usecase/hooks/useHostClient';
import { useHosts } from '~/usecase/context/HostsContext';
import { ConnectionStatus } from '~/domain/enums/connection.enum';
import {
  listTileSpaces,
  terminalParams,
  splitTileSections,
  tileContextLabel
} from '~/usecase/converter/tile.converter';

import styles from './styles';

const STATUS_BANNER: Partial<Record<ConnectionStatus, string>> = {
  connecting: 'Connecting...',
  offline: 'Cannot reach the computer. Retrying...',
  denied: 'This phone is no longer paired. Remove the host and pair again.'
};

const HostPage = () => {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { hosts } = useHosts();
  const { client, status } = useHostClient(id);
  const caps = useCaps(id);
  const [pushPrefs, setPushPrefs] = React.useState<PushPrefs | null>(null);
  const insets = useSafeAreaInsets();
  const { tiles, error, refreshing, refresh } = useTiles(client, status);
  const host = hosts.find((h) => h.id === id);
  const banner = STATUS_BANNER[status];
  const [query, setQuery] = React.useState('');
  const [menuTile, setMenuTile] = React.useState<RemoteTile | null>(null);
  const [workersExpanded, setWorkersExpanded] = React.useState(false);
  const [showFinishedWorkers, setShowFinishedWorkers] = React.useState(false);
  const { pinnedIds, unreadCount, isUnread, togglePin, markRead, markUnread, markAllRead } = useTileState(id, tiles);
  const {
    spaceKey,
    sortMode,
    collapsed,
    showExited,
    selectSpace,
    selectSortMode,
    toggleShowExited,
    toggleCollapsed,
    setGroupsCollapsed
  } = useTileView(id);

  const spaces = React.useMemo(() => listTileSpaces(tiles), [tiles]);
  const activeSpace = spaces.some((s) => s.key === spaceKey) ? spaceKey : null;

  const { sections, workerSections, runningWorkerCount, exitedCount, hasWorkers } = React.useMemo(
    () => splitTileSections(tiles, { query, showExited, spaceKey: activeSpace, pinnedIds, showFinishedWorkers, sortMode }),
    [tiles, query, showExited, activeSpace, pinnedIds, showFinishedWorkers, sortMode]
  );

  const multiSpace = React.useMemo(
    () => new Set(tiles.map((t) => t.space?.id).filter(Boolean)).size > 1,
    [tiles]
  );

  const allSections = React.useMemo((): TileSection[] => {
    const mapped = sortMode === 'projects'
      ? sections.map((s) =>
          s.groupKind && collapsed.has(s.key) ? { ...s, data: [], collapsedCount: s.data.length } : s
        )
      : sections;
    const result: TileSection[] = [...mapped];
    if (hasWorkers) {
      result.push({ key: 'workers-header', title: 'Workers', data: [], isWorkerSection: true, runningWorkerCount });
      if (workersExpanded) result.push(...workerSections);
    }
    return result;
  }, [sections, workerSections, hasWorkers, workersExpanded, runningWorkerCount, sortMode, collapsed]);

  const groupKeys = React.useMemo(
    () => (sortMode === 'projects' ? sections.filter((s) => s.groupKind).map((s) => s.key) : []),
    [sections, sortMode]
  );
  const allCollapsed = groupKeys.length > 0 && groupKeys.every((key) => collapsed.has(key));

  const toggleAllGroups = () => setGroupsCollapsed(groupKeys, !allCollapsed);

  const emptyMessage = (() => {
    if (tiles.length === 0) return 'No open tiles.';
    if (sortMode === 'attention' && !query) return 'Nothing needs you right now.';
    return 'No matching tiles.';
  })();

  const openTile = (tile: RemoteTile) => {
    if (tile.kind === 'canvas') {
      if (!tile.filePath) return;
      router.push({ pathname: '/file', params: { host: id, tile: tile.tileId, path: tile.filePath } });
      return;
    }
    router.push({ pathname: '/terminal', params: terminalParams(id, tile) });
  };

  const openNewTile = () => router.push({ pathname: '/new-tile', params: { host: id } });

  const canLoadPushPrefs = status === ConnectionStatus.Ready && caps.has('push.prefs');

  React.useEffect(() => {
    let active = true;
    setPushPrefs(null);
    if (menuTile && client && canLoadPushPrefs) {
      void wave2Service.pushPrefs(client).then((prefs) => {
        if (active) setPushPrefs(prefs);
      }).catch((error) => { if (active) Alert.alert('Notifications', String(error)); });
    }
    return () => { active = false; };
  }, [menuTile, client, canLoadPushPrefs]);

  const openTileMenu = (tile: RemoteTile) => setMenuTile(tile);

  const runTileAction = async (action: () => Promise<unknown>, reload = false) => {
    try {
      await action();
      if (reload) refresh();
    } catch (error) {
      Alert.alert('Tile action failed', String(error));
    }
  };

  const closeTileMenu = () => setMenuTile(null);

  const renameTile = (tile: RemoteTile, title: string) => {
    if (client) void runTileAction(() => wave2Service.renameTile(client, tile.tileId, title), true);
  };

  const closeTile = (tile: RemoteTile) => {
    if (client) void runTileAction(() => wave2Service.closeTile(client, tile.tileId), true);
  };

  const muteTile = (tile: RemoteTile, muted: boolean) => {
    if (client) void runTileAction(() => wave2Service.mute(client, tile.tileId, muted));
  };

  const handleTogglePin = (tile: RemoteTile) => togglePin(tile.tileId);

  const handleToggleRead = (tile: RemoteTile) => {
    if (isUnread(tile)) markRead(tile);
    else markUnread(tile);
  };

  const toggleWorkersExpanded = () => setWorkersExpanded((v) => !v);

  const toggleShowFinished = () => setShowFinishedWorkers((v) => !v);

  const renderHeaderRight = () => (
    <View style={styles.headerRight}>
      <StatusDot status={status} />
      {tiles.length > 0 && (
        <IconButton icon="check-circle" label="Mark all read" active={unreadCount > 0} onPress={markAllRead} />
      )}
      {status === ConnectionStatus.Ready && (
        <IconButton icon="plus" label={caps.has('chat.open') ? 'New chat' : 'New terminal'} onPress={openNewTile} />
      )}
    </View>
  );

  const renderSectionHeader = ({ section }: { section: TileSection }) => {
    if (section.key === 'workers-header') {
      return (
        <WorkersToggle
          expanded={workersExpanded}
          runningCount={section.runningWorkerCount ?? 0}
          showFinished={showFinishedWorkers}
          onToggleExpand={toggleWorkersExpanded}
          onToggleShowFinished={toggleShowFinished}
        />
      );
    }
    if (sortMode === 'projects' && section.groupKind) {
      const handleToggle = () => toggleCollapsed(section.key);
      return (
        <GroupSectionHeader
          title={section.title}
          groupKind={section.groupKind}
          onToggle={handleToggle}
          statusLevel={section.groupStatusLevel ?? null}
          collapsed={collapsed.has(section.key)}
          tileCount={section.collapsedCount ?? section.data.length}
          spaceName={section.isFirstInSpace ? section.spaceName : undefined}
        />
      );
    }
    if (!section.title) return null;
    return <SectionHeader title={section.title} />;
  };

  const renderItem = ({ item, section }: { item: RemoteTile; section: TileSection }) => (
    <View style={sortMode === 'projects' && section.groupKind ? styles.nested : undefined}>
      <TileRow
        tile={item}
        unread={isUnread(item)}
        onOpen={openTile}
        onLongPress={openTileMenu}
        contextLabel={sortMode !== 'projects' || section.key === 'pinned' ? tileContextLabel(item, multiSpace) : null}
      />
    </View>
  );

  return (
    <View style={[pageStyles.screen, { paddingBottom: insets.bottom }]}>
      <Stack.Screen options={{ title: host?.displayName || host?.name || 'Computer', headerRight: renderHeaderRight }} />
      {banner && <Text style={pageStyles.banner}>{banner}</Text>}
      {error && <Text style={pageStyles.error}>{error}</Text>}
      <SortModeTabs value={sortMode} onChange={selectSortMode} />
      <View style={styles.toolbar}>
        <View style={styles.toolbarSpaces}>
          <SpacePicker spaces={spaces} value={activeSpace} onChange={selectSpace} />
        </View>
        {groupKeys.length > 1 && <CollapseAllButton allCollapsed={allCollapsed} onPress={toggleAllGroups} />}
      </View>
      {tiles.length > 0 && (
        <TileSearch query={query} onQueryChange={setQuery} />
      )}
      <SectionList
        sections={allSections}
        stickySectionHeadersEnabled
        keyboardShouldPersistTaps="handled"
        keyExtractor={(tile) => tile.tileId}
        contentContainerStyle={styles.list}
        renderItem={renderItem}
        renderSectionHeader={renderSectionHeader}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={COLORS.accent} />}
        ListFooterComponent={
          exitedCount > 0 && sortMode !== 'attention' ? <ExitedToggle count={exitedCount} shown={showExited} onPress={toggleShowExited} /> : undefined
        }
        ListEmptyComponent={
          status === ConnectionStatus.Ready ? <Text style={pageStyles.body}>{emptyMessage}</Text> : undefined
        }
      />
      <TileActionSheet
        tile={menuTile}
        pinned={menuTile ? pinnedIds.has(menuTile.tileId) : false}
        unread={menuTile ? isUnread(menuTile) : false}
        onClose={closeTileMenu}
        canRename={status === ConnectionStatus.Ready && caps.has('tile.rename')}
        canClose={status === ConnectionStatus.Ready && caps.has('tile.close')}
        muted={pushPrefs && menuTile ? pushPrefs.mutedTiles.includes(menuTile.tileId) : null}
        canMute={status === ConnectionStatus.Ready && caps.has('push.mute') && caps.has('push.prefs')}
        onRename={renameTile}
        onCloseTile={closeTile}
        onMute={muteTile}
        onTogglePin={handleTogglePin}
        onToggleRead={handleToggleRead}
      />
    </View>
  );
};

export default HostPage;
