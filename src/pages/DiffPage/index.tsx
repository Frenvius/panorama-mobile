import React from 'react';
import { Stack, useLocalSearchParams } from 'expo-router';
import { View, Text, FlatList, RefreshControl } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import pageStyles from '~/styles/page.styles';
import AppHeader from '~/components/commons/AppHeader';
import CircleButton from '~/components/commons/CircleButton';
import SheetSurface from '~/components/commons/SheetSurface';
import DiffLine from '~/components/Git/DiffLine';
import FindBar from '~/components/commons/FindBar';
import { COLORS } from '~/usecase/util/constants';
import { useFind } from '~/usecase/hooks/useFind';
import { useGitDiff } from '~/usecase/hooks/useGit';
import { useHostClient } from '~/usecase/hooks/useHostClient';
import { splitPath } from '~/usecase/converter/git.converter';

import styles from './styles';

type DiffParams = { host: string; tile: string; path: string };

const KIND_BADGE: Record<string, { label: string; bg: string; fg: string }> = {
  modified: { label: 'Modified', bg: '#2b2312', fg: '#e0b04a' },
  added: { label: 'Added', bg: '#12261a', fg: '#3fb950' },
  deleted: { label: 'Deleted', bg: '#2a1416', fg: '#ff6b6b' }
};

const deriveDiffKind = (lines: string[]): string | null => {
  for (const line of lines) {
    if (line.startsWith('new file mode')) return 'added';
    if (line.startsWith('deleted file mode')) return 'deleted';
    if (line.startsWith('@@')) return 'modified';
  }
  return null;
};

const DiffPage = () => {
  const insets = useSafeAreaInsets();
  const { host, tile, path } = useLocalSearchParams<DiffParams>();
  const { client, status } = useHostClient(host);
  const { data: diff, error, loading, refresh } = useGitDiff(client, status, tile, path);
  const lines = React.useMemo(() => (diff ? diff.diff.split('\n') : []), [diff]);
  const find = useFind(lines);
  const empty = diff !== null && diff.diff.trim().length === 0;

  const linesWithNums = React.useMemo<{ line: string; lineNum: number | undefined }[]>(() => {
    let curLine: number | undefined;
    return lines.map((line) => {
      const hunkMatch = line.match(/^@@ -\d+(?:,\d+)? \+(\d+)(?:,\d+)? @@/);
      if (hunkMatch) {
        curLine = parseInt(hunkMatch[1], 10) - 1;
        return { line, lineNum: undefined };
      }
      if (line.startsWith('+') && !line.startsWith('+++')) {
        if (curLine !== undefined) curLine++;
        return { line, lineNum: curLine };
      }
      if (line.startsWith('-') && !line.startsWith('---')) {
        return { line, lineNum: undefined };
      }
      if (
        curLine !== undefined &&
        !line.startsWith('---') &&
        !line.startsWith('+++') &&
        !line.startsWith('diff ') &&
        !line.startsWith('index ')
      ) {
        curLine++;
        return { line, lineNum: curLine };
      }
      return { line, lineNum: undefined };
    });
  }, [lines]);

  const { adds, dels } = React.useMemo(() => {
    let a = 0;
    let d = 0;
    for (const line of lines) {
      if (line.startsWith('+') && !line.startsWith('+++')) a++;
      else if (line.startsWith('-') && !line.startsWith('---')) d++;
    }
    return { adds: a, dels: d };
  }, [lines]);

  const diffKind = React.useMemo(() => deriveDiffKind(lines), [lines]);
  const badge = diffKind ? KIND_BADGE[diffKind] : null;

  const { name, dir } = splitPath(path);

  const handleOpenFind = () => find.setOpen(true);
  const handleCloseFind = () => find.setOpen(false);

  const renderFooter = () =>
    diff?.truncated ? (
      <Text style={styles.note}>Diff too large, showing the beginning only.</Text>
    ) : null;

  return (
    <View style={[pageStyles.screen, { paddingBottom: insets.bottom }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <AppHeader
        title={name}
        subtitle={dir || undefined}
        right={<CircleButton icon="search" label="Find in diff" onPress={handleOpenFind} />}
      />
      {error && <Text style={pageStyles.error}>{error}</Text>}
      <SheetSurface borderRadius={28}>
        <View style={styles.topRow}>
          {badge && (
            <View style={[styles.kindBadge, { backgroundColor: badge.bg }]}>
              <Text style={[styles.kindLabel, { color: badge.fg }]}>{badge.label}</Text>
            </View>
          )}
          {(adds > 0 || dels > 0) && (
            <>
              <Text style={[styles.stat, styles.addStat]}>+{adds}</Text>
              <Text style={[styles.stat, styles.delStat]}>-{dels}</Text>
            </>
          )}
        </View>
        {find.open && (
          <FindBar
            query={find.query}
            current={find.current}
            total={find.matches.length}
            onChange={find.changeQuery}
            onMove={find.move}
            onClose={handleCloseFind}
          />
        )}
        {empty && <Text style={styles.note}>No changes against HEAD.</Text>}
        <FlatList
          ref={find.list}
          data={lines}
          extraData={find.open ? find.byLine : null}
          initialNumToRender={60}
          keyExtractor={(_, index) => String(index)}
          renderItem={({ item, index }) => (
            <DiffLine
              line={item}
              lineNum={linesWithNums[index]?.lineNum}
              matches={find.open ? find.byLine.get(index) : undefined}
            />
          )}
          onScrollToIndexFailed={find.scrollFailed}
          ListFooterComponent={renderFooter}
          contentContainerStyle={styles.content}
          refreshControl={
            <RefreshControl refreshing={loading} onRefresh={refresh} tintColor={COLORS.accent} />
          }
        />
      </SheetSurface>
    </View>
  );
};

export default DiffPage;
