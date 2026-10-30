import type { RemoteTile } from '~/domain/interfaces/tile.interface';

import React from 'react';
import { View, Text, FlatList, RefreshControl } from 'react-native';
import { Stack, useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import pageStyles from '~/styles/page.styles';
import TileRow from '~/components/Tiles/TileRow';
import IconButton from '~/components/commons/IconButton';
import StatusDot from '~/components/commons/StatusDot';
import { COLORS } from '~/usecase/util/constants';
import { useTiles } from '~/usecase/hooks/useTiles';
import { useHostClient } from '~/usecase/hooks/useHostClient';
import { useHosts } from '~/usecase/context/HostsContext';
import { terminalParams } from '~/usecase/converter/tile.converter';
import { ConnectionStatus } from '~/domain/enums/connection.enum';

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
      <FlatList
        data={tiles}
        keyExtractor={(tile) => tile.tileId}
        contentContainerStyle={pageStyles.list}
        renderItem={({ item }) => <TileRow tile={item} onOpen={openTile} />}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={COLORS.accent} />}
        ListEmptyComponent={
          status === ConnectionStatus.Ready ? <Text style={pageStyles.body}>No open terminals.</Text> : undefined
        }
      />
    </View>
  );
};

export default HostPage;
