import type { RemoteTile } from '~/domain/interfaces/tile.interface';

import React from 'react';
import { View, Text, FlatList, RefreshControl } from 'react-native';
import { Stack, useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import pageStyles from '~/styles/page.styles';
import TileRow from '~/components/Tiles/TileRow';
import IconButton from '~/components/commons/IconButton';
import StatusDot from '~/components/commons/StatusDot';
import TileFilters from '~/components/Tiles/TileFilters';
import { COLORS } from '~/usecase/util/constants';
import { useTiles } from '~/usecase/hooks/useTiles';
import { TileFilter } from '~/domain/enums/tileFilter.enum';
import { useHostClient } from '~/usecase/hooks/useHostClient';
import { useHosts } from '~/usecase/context/HostsContext';
import { ConnectionStatus } from '~/domain/enums/connection.enum';
import {
  filterTiles,
  terminalParams,
  countTilesByState,
  sortByLastActivity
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
  const counts = React.useMemo(() => countTilesByState(tiles), [tiles]);
  const visibleTiles = React.useMemo(
    () => sortByLastActivity(filterTiles(tiles, filter, query)),
    [tiles, filter, query]
  );
  const emptyMessage = tiles.length > 0 ? 'No matching terminals.' : 'No open terminals.';

  const openTile = (tile: RemoteTile) => router.push({ pathname: '/terminal', params: terminalParams(id, tile) });

  const openNewTile = () => router.push({ pathname: '/new-tile', params: { host: id } });

  const renderHeaderRight = () => (
    <View style={styles.headerRight}>
      <StatusDot status={status} />
      {status === ConnectionStatus.Ready && <IconButton icon="plus" label="New terminal" onPress={openNewTile} />}
    </View>
  );

  return (
    <View style={[pageStyles.screen, { paddingBottom: insets.bottom }]}>
      <Stack.Screen options={{ title: host?.name ?? 'Computer', headerRight: renderHeaderRight }} />
      {banner && <Text style={pageStyles.banner}>{banner}</Text>}
      {error && <Text style={pageStyles.error}>{error}</Text>}
      {tiles.length > 0 && (
        <TileFilters
          query={query}
          filter={filter}
          counts={counts}
          onQueryChange={setQuery}
          onFilterChange={setFilter}
        />
      )}
      <FlatList
        data={visibleTiles}
        keyboardShouldPersistTaps="handled"
        keyExtractor={(tile) => tile.tileId}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => <TileRow tile={item} onOpen={openTile} />}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={COLORS.accent} />}
        ListEmptyComponent={
          status === ConnectionStatus.Ready ? <Text style={pageStyles.body}>{emptyMessage}</Text> : undefined
        }
      />
    </View>
  );
};

export default HostPage;
