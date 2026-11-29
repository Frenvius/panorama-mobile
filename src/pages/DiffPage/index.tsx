import React from 'react';
import { Stack, useLocalSearchParams } from 'expo-router';
import { View, Text, FlatList, RefreshControl } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import pageStyles from '~/styles/page.styles';
import DiffLine from '~/components/Git/DiffLine';
import FindBar from '~/components/commons/FindBar';
import IconButton from '~/components/commons/IconButton';
import { COLORS } from '~/usecase/util/constants';
import { useFind } from '~/usecase/hooks/useFind';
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
  const find = useFind(lines);
  const empty = diff !== null && diff.diff.trim().length === 0;

  const renderFooter = () => diff?.truncated && <Text style={styles.note}>Diff too large, showing the beginning only.</Text>;

  return (
    <View style={[pageStyles.screen, { paddingBottom: insets.bottom }]}>
      <Stack.Screen options={{ title: splitPath(path).name, headerRight: () => <IconButton icon="search" label="Find in diff" onPress={() => find.setOpen(true)} /> }} />
      {error && <Text style={pageStyles.error}>{error}</Text>}
      {find.open && <FindBar query={find.query} current={find.current} total={find.matches.length} onChange={find.changeQuery} onMove={find.move} onClose={() => find.setOpen(false)} />}
      {empty && <Text style={styles.note}>No changes against HEAD.</Text>}
      <FlatList
        ref={find.list}
        data={lines}
        extraData={find.open ? find.byLine : null}
        initialNumToRender={60}
        keyExtractor={(_, index) => String(index)}
        renderItem={({ item, index }) => <DiffLine line={item} matches={find.open ? find.byLine.get(index) : undefined} />}
        onScrollToIndexFailed={find.scrollFailed}
        ListFooterComponent={renderFooter}
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} tintColor={COLORS.accent} />}
      />
    </View>
  );
};

export default DiffPage;
