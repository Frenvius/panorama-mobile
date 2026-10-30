import React from 'react';
import { Stack, useLocalSearchParams } from 'expo-router';
import { View, Text, FlatList, RefreshControl } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import pageStyles from '~/styles/page.styles';
import DiffLine from '~/components/Git/DiffLine';
import { COLORS } from '~/usecase/util/constants';
import { useGitDiff } from '~/usecase/hooks/useGit';
import { useHostClient } from '~/usecase/hooks/useHostClient';
import { splitPath } from '~/usecase/converter/git.converter';

import styles from './styles';

type DiffParams = { host: string; tile: string; path: string };

const DiffPage = () => {
  const insets = useSafeAreaInsets();
  const { host, tile, path } = useLocalSearchParams<DiffParams>();
  const { client, status } = useHostClient(host);
  const { data: diff, error, loading, refresh } = useGitDiff(client, status, tile, path);
  const lines = React.useMemo(() => (diff ? diff.diff.split('\n') : []), [diff]);
  const empty = diff !== null && diff.diff.trim().length === 0;

  const renderFooter = () => diff?.truncated && <Text style={styles.note}>Diff too large, showing the beginning only.</Text>;

  return (
    <View style={[pageStyles.screen, { paddingBottom: insets.bottom }]}>
      <Stack.Screen options={{ title: splitPath(path).name }} />
      {error && <Text style={pageStyles.error}>{error}</Text>}
      {empty && <Text style={styles.note}>No changes against HEAD.</Text>}
      <FlatList
        data={lines}
        initialNumToRender={60}
        keyExtractor={(_, index) => String(index)}
        renderItem={({ item }) => <DiffLine line={item} />}
        ListFooterComponent={renderFooter}
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} tintColor={COLORS.accent} />}
      />
    </View>
  );
};

export default DiffPage;
