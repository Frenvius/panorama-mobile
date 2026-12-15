import type { FileEntry, FileSearch } from '~/domain/interfaces/file.interface';

import React from 'react';
import { View, Text, TextInput, FlatList, RefreshControl, Alert, Pressable, ScrollView } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Stack, useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import pageStyles from '~/styles/page.styles';
import AppHeader from '~/components/commons/AppHeader';
import MatchText from '~/components/commons/MatchText';
import CopyFeedback from '~/components/commons/CopyFeedback';
import SheetSurface from '~/components/commons/SheetSurface';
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
      wave2Service
        .searchFiles(client, tile, query)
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

  const showActions = (entry: FileEntry) =>
    Alert.alert(entry.name, undefined, [
      { text: 'Copy name', onPress: () => void copy(entry.name) },
      { text: 'Copy relative path', onPress: () => void copy(childPath(path, entry.name)) },
      { text: 'Cancel', style: 'cancel' }
    ]);

  const folderName = path ? (path.split('/').pop() ?? path) : title;
  const headerTitle = path ? folderName : `Files`;

  const crumbs = path ? path.split('/') : [];

  const renderBreadcrumb = () => (
    <View style={styles.breadcrumb}>
      <Text style={styles.crumbLink}>{title}</Text>
      {crumbs.map((seg, i) => (
        <React.Fragment key={i}>
          <Text style={styles.crumbSep}>/</Text>
          {i === crumbs.length - 1 ? (
            <Text style={styles.crumbCurrent}>{seg}</Text>
          ) : (
            <Text style={styles.crumbLink}>{seg}</Text>
          )}
        </React.Fragment>
      ))}
    </View>
  );

  const results = search?.results ?? [];

  return (
    <View style={[pageStyles.screen, { paddingBottom: insets.bottom }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <AppHeader title={headerTitle} subtitle={title} />
      <CopyFeedback visible={copied} />
      {(searching ? searchError : error) && (
        <Text style={pageStyles.error}>{searching ? searchError : error}</Text>
      )}
      <SheetSurface>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          {canSearch && (
            <View style={styles.searchPill}>
              <Feather name="search" size={16} color={COLORS.dim} />
              <TextInput
                accessibilityLabel="Search files"
                autoCapitalize="none"
                autoCorrect={false}
                placeholder="Search files"
                placeholderTextColor={COLORS.dim}
                style={styles.searchInput}
                value={query}
                onChangeText={setQuery}
              />
            </View>
          )}
          {renderBreadcrumb()}
          {searching ? (
            <>
              {search?.truncated && <Text style={styles.note}>Results truncated.</Text>}
              {search && results.length === 0 && <Text style={styles.note}>No matching files.</Text>}
              {results.length > 0 && (
                <View style={styles.resultGroup}>
                  {results.map((item, i) => (
                    <Pressable
                      key={item.path}
                      accessibilityRole="button"
                      onPress={() => openResult(item)}
                      style={[styles.resultRow, i === results.length - 1 && styles.resultRowLast]}
                    >
                      <Feather
                        name={item.dir ? 'folder' : 'file-text'}
                        size={20}
                        color={item.dir ? COLORS.busyText : COLORS.dim}
                      />
                      <Text style={styles.resultPath}>
                        <MatchText
                          text={item.path}
                          matches={findMatches([item.path], query).map((match) => ({
                            ...match,
                            current: false
                          }))}
                        />
                      </Text>
                    </Pressable>
                  ))}
                </View>
              )}
            </>
          ) : (
            <>
              {listing && listing.total > listing.entries.length && (
                <Text style={styles.note}>
                  Showing {listing.entries.length} of {listing.total} entries
                </Text>
              )}
              {listing && listing.entries.length === 0 && (
                <Text style={styles.note}>Empty folder.</Text>
              )}
              {listing && listing.entries.length > 0 && (
                <View style={styles.fileGroup}>
                  <FlatList
                    data={listing.entries}
                    keyExtractor={(entry) => entry.name}
                    renderItem={({ item }) => (
                      <FileEntryRow entry={item} onOpen={openEntry} onActions={showActions} />
                    )}
                    scrollEnabled={false}
                    refreshControl={
                      <RefreshControl
                        refreshing={loading}
                        onRefresh={refresh}
                        tintColor={COLORS.accent}
                      />
                    }
                  />
                </View>
              )}
            </>
          )}
        </ScrollView>
      </SheetSurface>
    </View>
  );
};

export default FilesPage;
