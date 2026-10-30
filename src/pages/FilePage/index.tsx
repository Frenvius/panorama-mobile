import React from 'react';
import { Stack, useLocalSearchParams } from 'expo-router';
import { View, Text, FlatList, RefreshControl } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import pageStyles from '~/styles/page.styles';
import SourceLine from '~/components/Files/SourceLine';
import { COLORS } from '~/usecase/util/constants';
import { useFileContent } from '~/usecase/hooks/useFiles';
import { useHostClient } from '~/usecase/hooks/useHostClient';
import { fileLines, formatSize } from '~/usecase/converter/file.converter';

import styles from './styles';

type FileParams = { host: string; tile: string; path: string };

const GUTTER_CHAR_WIDTH = 8;

const FilePage = () => {
  const insets = useSafeAreaInsets();
  const { host, tile, path } = useLocalSearchParams<FileParams>();
  const { client, status } = useHostClient(host);
  const { data: file, error, loading, refresh } = useFileContent(client, status, tile, path);
  const lines = React.useMemo(() => (file?.text === undefined ? [] : fileLines(file.text)), [file]);
  const gutter = String(lines.length).length * GUTTER_CHAR_WIDTH;

  const renderHeader = () =>
    file && (
      <Text style={styles.note}>
        {file.binary ? `Binary file, ${formatSize(file.size)}` : `${lines.length} lines, ${formatSize(file.size)}`}
      </Text>
    );

  const renderFooter = () => file?.truncated && <Text style={styles.note}>File too large, showing the beginning only.</Text>;

  return (
    <View style={[pageStyles.screen, { paddingBottom: insets.bottom }]}>
      <Stack.Screen options={{ title: path.split('/').pop() }} />
      {error && <Text style={pageStyles.error}>{error}</Text>}
      <FlatList
        data={lines}
        initialNumToRender={60}
        keyExtractor={(_, index) => String(index)}
        renderItem={({ item, index }) => <SourceLine number={index + 1} text={item} gutter={gutter} />}
        ListHeaderComponent={renderHeader}
        ListFooterComponent={renderFooter}
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} tintColor={COLORS.accent} />}
      />
    </View>
  );
};

export default FilePage;
