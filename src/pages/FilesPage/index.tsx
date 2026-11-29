import type { FileEntry, FileSearch } from '~/domain/interfaces/file.interface';

import React from 'react';
import { View, Text, TextInput, FlatList, RefreshControl, Alert, Pressable } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Stack, useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import pageStyles from '~/styles/page.styles';
import MatchText from '~/components/commons/MatchText';
import CopyFeedback from '~/components/commons/CopyFeedback';
import { useCaps } from '~/usecase/hooks/useCaps';
import { wave2Service } from '~/usecase/service/wave2';
import { findMatches } from '~/usecase/util/findMatches';
import { ConnectionStatus } from '~/domain/enums/connection.enum';
import { useCopyText } from '~/usecase/hooks/useCopyText';
import FileEntryRow from '~/components/Files/FileEntryRow';
import { COLORS } from '~/usecase/util/constants';
import { useFileList } from '~/usecase/hooks/useFiles';
import { useHostClient } from '~/usecase/hooks/useHostClient';
import { childPath } from '~/usecase/converter/file.converter';

import styles from './styles';

type FilesParams = { host: string; tile: string; title: string; path?: string };

const FilesPage = () => {
  const { copied, copy } = useCopyText();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { host, tile, title, path = '' } = useLocalSearchParams<FilesParams>();
  const { client, status } = useHostClient(host);
  const { has } = useCaps(host);
  const canSearch = has('fs.search');
  const [query, setQuery] = React.useState('');
  const [search, setSearch] = React.useState<FileSearch | null>(null);
  const [searchError, setSearchError] = React.useState<string | null>(null);
  const searching = canSearch && query.trim().length > 0;
  const { data: listing, error, loading, refresh } = useFileList(client, status, tile, path);

  React.useEffect(() => {
    let active = true;
    setSearch(null);
    setSearchError(null);
    if (!canSearch || !client || status !== ConnectionStatus.Ready || !query.trim()) return;
    const timer = setTimeout(() => {
      wave2Service.searchFiles(client, tile, query)
        .then((result) => { if (active) setSearch(result); })
        .catch((e: unknown) => { if (active) setSearchError(String(e)); });
    }, 250);
    return () => { active = false; clearTimeout(timer); };
  }, [canSearch, client, status, tile, query]);

  const openResult = (entry: FileSearch['results'][number]) => {
    if (entry.dir) router.push({ pathname: '/files', params: { host, tile, title, path: entry.path } });
    else router.push({ pathname: '/file', params: { host, tile, path: entry.path } });
  };

  const openEntry = React.useCallback(
    (entry: FileEntry) => {
      const next = childPath(path, entry.name);
      if (entry.dir) router.push({ pathname: '/files', params: { host, tile, title, path: next } });
      else router.push({ pathname: '/file', params: { host, tile, path: next } });
    },
    [router, host, tile, title, path]
  );

  const showActions = (entry: FileEntry) => Alert.alert(entry.name, undefined, [
    { text: 'Copy name', onPress: () => void copy(entry.name) },
    { text: 'Copy relative path', onPress: () => void copy(childPath(path, entry.name)) },
    { text: 'Cancel', style: 'cancel' }
  ]);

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
      <CopyFeedback visible={copied} />
      {canSearch && <TextInput accessibilityLabel="Search files" placeholder="Search files" placeholderTextColor={COLORS.dim} style={styles.input} value={query} onChangeText={setQuery} autoCapitalize="none" autoCorrect={false} />}
      {(searching ? searchError : error) && <Text style={pageStyles.error}>{searching ? searchError : error}</Text>}
      {searching ? <FlatList
        data={search?.results ?? []}
        keyboardShouldPersistTaps="handled"
        keyExtractor={(entry) => entry.path}
        ListHeaderComponent={search?.truncated ? <Text style={styles.note}>Results truncated.</Text> : undefined}
        ListEmptyComponent={search ? <Text style={styles.note}>No matching files.</Text> : undefined}
        renderItem={({ item }) => <Pressable accessibilityRole="button" onPress={() => openResult(item)} style={styles.result}>
          <Feather name={item.dir ? 'folder' : 'file-text'} size={18} color={item.dir ? COLORS.accent : COLORS.dim} />
          <Text style={styles.resultPath}><MatchText text={item.path} matches={findMatches([item.path], query).map((match) => ({ ...match, current: false }))} /></Text>
        </Pressable>}
      /> : <FlatList
        data={listing?.entries ?? []}
        keyExtractor={(entry) => entry.name}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        renderItem={({ item }) => <FileEntryRow entry={item} onOpen={openEntry} onActions={showActions} />}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} tintColor={COLORS.accent} />}
      />}
    </View>
  );
};

export default FilesPage;
