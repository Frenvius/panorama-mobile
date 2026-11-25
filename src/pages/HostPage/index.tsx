import type { SortMode } from '~/usecase/converter/tile.converter';
import type { RemoteTile } from '~/domain/interfaces/tile.interface';
import type { TileSection } from '~/usecase/converter/tile.converter';

import React from 'react';
import { View, Text, SectionList, RefreshControl } from 'react-native';
import { Stack, useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import pageStyles from '~/styles/page.styles';
import TileRow from '~/components/Tiles/TileRow';
import IconButton from '~/components/commons/IconButton';
import StatusDot from '~/components/commons/StatusDot';
import TileFilters from '~/components/Tiles/TileFilters';
import SectionHeader from '~/components/Tiles/SectionHeader';
import SortModeTabs from '~/components/Tiles/SortModeTabs';
import WorkersToggle from '~/components/Tiles/WorkersToggle';
import GroupSectionHeader from '~/components/Tiles/GroupSectionHeader';
import { COLORS } from '~/usecase/util/constants';
import { useTiles } from '~/usecase/hooks/useTiles';
import { TileFilter } from '~/domain/enums/tileFilter.enum';
import { useHostClient } from '~/usecase/hooks/useHostClient';
import { useHosts } from '~/usecase/context/HostsContext';
import { ConnectionStatus } from '~/domain/enums/connection.enum';
import {
  terminalParams,
  countTilesByState,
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
  const insets = useSafeAreaInsets();
  const { tiles, error, refreshing, refresh } = useTiles(client, status);
  const host = hosts.find((h) => h.id === id);
  const banner = STATUS_BANNER[status];
  const [query, setQuery] = React.useState('');
  const [filter, setFilter] = React.useState<TileFilter>(TileFilter.All);
  const [sortMode, setSortMode] = React.useState<SortMode>('projects');
  const [workersExpanded, setWorkersExpanded] = React.useState(false);
  const [showFinishedWorkers, setShowFinishedWorkers] = React.useState(false);

  const countableTiles = React.useMemo(
    () => tiles.filter((t) => !t.worker || t.worker.status === 'running'),
    [tiles]
  );
  const counts = React.useMemo(() => countTilesByState(countableTiles), [countableTiles]);

  const { sections, workerSections, runningWorkerCount, hasWorkers } = React.useMemo(
    () => splitTileSections(tiles, { filter, query, showFinishedWorkers, sortMode }),
    [tiles, filter, query, showFinishedWorkers, sortMode]
  );

  const multiWorkspace = React.useMemo(
    () => new Set(tiles.map((t) => t.workspace?.id).filter(Boolean)).size > 1,
    [tiles]
  );

  const allSections = React.useMemo((): TileSection[] => {
    const result: TileSection[] = [...sections];
    if (hasWorkers) {
      result.push({ key: 'workers-header', title: 'Workers', data: [], isWorkerSection: true, runningWorkerCount });
      if (workersExpanded) result.push(...workerSections);
    }
    return result;
  }, [sections, workerSections, hasWorkers, workersExpanded, runningWorkerCount]);

  const emptyMessage = tiles.length > 0 ? 'No matching tiles.' : 'No open tiles.';

  const openTile = (tile: RemoteTile) => {
    if (tile.kind === 'canvas') {
      if (tile.filePath) router.push({ pathname: '/file', params: { host: id, tile: tile.tileId, path: tile.filePath } });
      return;
    }
    router.push({ pathname: '/terminal', params: terminalParams(id, tile) });
  };

  const openNewTile = () => router.push({ pathname: '/new-tile', params: { host: id } });

  const toggleWorkersExpanded = () => setWorkersExpanded((v) => !v);

  const toggleShowFinished = () => setShowFinishedWorkers((v) => !v);

  const renderHeaderRight = () => (
    <View style={styles.headerRight}>
      <StatusDot status={status} />
      {status === ConnectionStatus.Ready && <IconButton icon="plus" label="New terminal" onPress={openNewTile} />}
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
      return (
        <GroupSectionHeader
          title={section.title}
          tileCount={section.data.length}
          groupKind={section.groupKind}
          statusLevel={section.groupStatusLevel ?? null}
          workspaceName={section.isFirstInWorkspace ? section.workspaceName : undefined}
        />
      );
    }
    if (!section.title) return null;
    return <SectionHeader title={section.title} />;
  };

  const renderItem = ({ item }: { item: RemoteTile }) => (
    <TileRow
      tile={item}
      onOpen={openTile}
      contextLabel={sortMode !== 'projects' ? tileContextLabel(item, multiWorkspace) : null}
    />
  );

  return (
    <View style={[pageStyles.screen, { paddingBottom: insets.bottom }]}>
      <Stack.Screen options={{ title: host?.name ?? 'Computer', headerRight: renderHeaderRight }} />
      {banner && <Text style={pageStyles.banner}>{banner}</Text>}
      {error && <Text style={pageStyles.error}>{error}</Text>}
      <SortModeTabs value={sortMode} onChange={setSortMode} />
      {tiles.length > 0 && (
        <TileFilters
          query={query}
          filter={filter}
          counts={counts}
          onQueryChange={setQuery}
          onFilterChange={setFilter}
        />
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
        ListEmptyComponent={
          status === ConnectionStatus.Ready ? <Text style={pageStyles.body}>{emptyMessage}</Text> : undefined
        }
      />
    </View>
  );
};

export default HostPage;
