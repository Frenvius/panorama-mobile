import type { FileEntry } from '~/domain/interfaces/file.interface';

import React from 'react';
import { View, Text, FlatList, RefreshControl } from 'react-native';
import { Stack, useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import pageStyles from '~/styles/page.styles';
import FileEntryRow from '~/components/Files/FileEntryRow';
import { COLORS } from '~/usecase/util/constants';
import { useFileList } from '~/usecase/hooks/useFiles';
import { useHostClient } from '~/usecase/hooks/useHostClient';
import { childPath } from '~/usecase/converter/file.converter';

import styles from './styles';

type FilesParams = { host: string; tile: string; title: string; path?: string };

const FilesPage = () => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { host, tile, title, path = '' } = useLocalSearchParams<FilesParams>();
  const { client, status } = useHostClient(host);
  const { data: listing, error, loading, refresh } = useFileList(client, status, tile, path);

  const openEntry = React.useCallback(
    (entry: FileEntry) => {
      const next = childPath(path, entry.name);
      if (entry.dir) router.push({ pathname: '/files', params: { host, tile, title, path: next } });
      else router.push({ pathname: '/file', params: { host, tile, path: next } });
    },
    [router, host, tile, title, path]
  );

  const renderHeader = () => (
    <View style={styles.header}>
      <Text style={styles.path} numberOfLines={2} ellipsizeMode="head">
        {path ? `${title}/${path}` : title}
      </Text>
      {listing && listing.total > listing.entries.length && (
        <Text style={styles.note}>
          Showing {listing.entries.length} of {listing.total} entries
        </Text>
      )}
    </View>
  );

  const renderEmpty = () => listing && <Text style={styles.note}>Empty folder.</Text>;

  return (
    <View style={[pageStyles.screen, { paddingBottom: insets.bottom }]}>
      <Stack.Screen options={{ title: path ? path.split('/').pop() : `Files · ${title}` }} />
      {error && <Text style={pageStyles.error}>{error}</Text>}
      <FlatList
        data={listing?.entries ?? []}
        keyExtractor={(entry) => entry.name}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        renderItem={({ item }) => <FileEntryRow entry={item} onOpen={openEntry} />}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} tintColor={COLORS.accent} />}
      />
    </View>
  );
};

export default FilesPage;
