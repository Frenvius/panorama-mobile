import type { GitFile } from '~/domain/interfaces/git.interface';

import React from 'react';
import { View, Text, FlatList, RefreshControl } from 'react-native';
import { Stack, useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import pageStyles from '~/styles/page.styles';
import GitFileRow from '~/components/Git/GitFileRow';
import { COLORS } from '~/usecase/util/constants';
import { useGitStatus } from '~/usecase/hooks/useGit';
import { useHostClient } from '~/usecase/hooks/useHostClient';
import { trackLabel } from '~/usecase/converter/git.converter';

import styles from './styles';

type GitParams = { host: string; tile: string; title: string };

const GitPage = () => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { host, tile, title } = useLocalSearchParams<GitParams>();
  const { client, status } = useHostClient(host);
  const { data: git, error, loading, refresh } = useGitStatus(client, status, tile);

  const openDiff = React.useCallback(
    (file: GitFile) => router.push({ pathname: '/diff', params: { host, tile, path: file.path } }),
    [router, host, tile]
  );

  const renderHeader = () =>
    git && (
      <View style={styles.header}>
        <Text style={styles.branch} numberOfLines={1}>
          {git.branch || 'Detached HEAD'}
        </Text>
        <Text style={styles.track}>{trackLabel(git)}</Text>
        <Text style={styles.count}>
          {git.total === 0 ? 'Working tree clean' : `${git.total} changed ${git.total === 1 ? 'file' : 'files'}`}
          {git.total > git.files.length ? `, showing ${git.files.length}` : ''}
        </Text>
      </View>
    );

  return (
    <View style={[pageStyles.screen, { paddingBottom: insets.bottom }]}>
      <Stack.Screen options={{ title: `Git · ${title}` }} />
      {error && <Text style={pageStyles.error}>{error}</Text>}
      <FlatList
        data={git?.files ?? []}
        keyExtractor={(file) => file.path}
        ListHeaderComponent={renderHeader}
        renderItem={({ item }) => <GitFileRow file={item} onOpen={openDiff} />}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} tintColor={COLORS.accent} />}
      />
    </View>
  );
};

export default GitPage;
