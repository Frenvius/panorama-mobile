import type { GitFile, GitPaths } from '~/domain/interfaces/git.interface';

import React from 'react';
import { View, Text, FlatList, RefreshControl, Pressable, TextInput, Alert } from 'react-native';
import { Stack, useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import pageStyles from '~/styles/page.styles';
import GitFileRow from '~/components/Git/GitFileRow';
import IconButton from '~/components/commons/IconButton';
import { ConnectionStatus } from '~/domain/enums/connection.enum';
import { useCaps } from '~/usecase/hooks/useCaps';
import { gitStatus } from '~/usecase/util/gitStatus';
import { wave2Service } from '~/usecase/service/wave2';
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
  const { data: git, setData, error, loading, refresh } = useGitStatus(client, status, tile);
  const { has } = useCaps(host);
  const [message, setMessage] = React.useState('');
  const [writeError, setWriteError] = React.useState<string | null>(null);
  const [sha, setSha] = React.useState('');
  const [busy, setBusy] = React.useState(false);
  const writing = React.useRef(false);
  const canWrite = has('git.stage') || has('git.unstage') || has('git.commit');
  const ready = client !== null && status === ConnectionStatus.Ready;
  const staged = git?.files.filter((file) => gitStatus(file.status).staged) ?? [];
  const changes = git?.files.filter((file) => gitStatus(file.status).unstaged) ?? [];
  const noStaged = staged.length === 0 && (!git || git.total <= git.files.length);

  React.useEffect(() => {
    if (!sha) return;
    const timer = setTimeout(() => setSha(''), 4000);
    return () => clearTimeout(timer);
  }, [sha]);

  const write = async (action: 'stage' | 'unstage' | 'commit' | 'push', selection?: GitPaths) => {
    if (!client || !ready || loading || writing.current) return;
    writing.current = true;
    setBusy(true);
    setWriteError(null);
    try {
      if (action === 'stage' || action === 'unstage') {
        if (!selection) return;
        const next = await wave2Service[action](client, tile, selection);
        setData(next);
      } else if (action === 'commit') {
        const result = await wave2Service.commit(client, tile, message.trim());
        setMessage('');
        setSha(result.sha);
        refresh();
      } else {
        await wave2Service.push(client, tile);
        refresh();
      }
    } catch (e: unknown) {
      setWriteError(e instanceof Error ? e.message : String(e));
    } finally {
      writing.current = false;
      setBusy(false);
    }
  };

  const confirmPush = () => {
    if (!git) return;
    Alert.alert(`Push ${git.branch} to ${git.upstream || 'origin'}?`, undefined, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Push', onPress: () => void write('push') }
    ]);
  };

  const renderSection = (label: string, files: GitFile[], action: 'stage' | 'unstage') => (
    <View>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{label}</Text>
        {has(`git.${action}`) && (
          <Pressable accessibilityRole="button" disabled={!ready || busy || loading || files.length === 0} onPress={() => void write(action, { all: true })}>
            <Text style={[pageStyles.headerAction, (!ready || busy || loading || files.length === 0) && styles.disabled]}>
              {action === 'stage' ? 'Stage all' : 'Unstage all'}
            </Text>
          </Pressable>
        )}
      </View>
      {files.map((file) => (
        <View key={file.path} style={styles.file}>
          <View style={styles.fileBody}><GitFileRow file={file} onOpen={openDiff} /></View>
          {has(`git.${action}`) && ready && !busy && !loading && (
            <IconButton icon={action === 'stage' ? 'plus' : 'minus'} label={`${action === 'stage' ? 'Stage' : 'Unstage'} ${file.path}`} onPress={() => void write(action, { paths: [file.path] })} />
          )}
        </View>
      ))}
    </View>
  );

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
      <Stack.Screen options={{ title: `Git · ${title}`, headerRight: has('git.push') && git && (git.ahead > 0 || !git.upstream) && ready && !busy && !loading ? () => <Pressable accessibilityRole="button" onPress={confirmPush}><Text style={pageStyles.headerAction}>Push</Text></Pressable> : undefined }} />
      {error && <Text style={pageStyles.error}>{error}</Text>}
      {writeError && <Text accessibilityLiveRegion="polite" style={pageStyles.error}>{writeError}</Text>}
      <FlatList
        data={canWrite ? [] : git?.files ?? []}
        keyExtractor={(file) => file.path}
        ListHeaderComponent={renderHeader}
        ListFooterComponent={canWrite && git ? <>{renderSection('Staged', staged, 'unstage')}{renderSection('Changes', changes, 'stage')}</> : undefined}
        renderItem={({ item }) => <GitFileRow file={item} onOpen={openDiff} />}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={busy ? () => undefined : refresh} tintColor={COLORS.accent} />}
      />
      {has('git.commit') && (
        <View style={styles.commitBar}>
          {sha ? <Text accessibilityLiveRegion="polite" style={styles.success}>Committed {sha}</Text> : null}
          <View style={styles.commitRow}>
            <TextInput accessibilityLabel="Commit message" multiline placeholder="Commit message" placeholderTextColor={COLORS.dim} value={message} onChangeText={setMessage} style={styles.input} />
            <Pressable accessibilityRole="button" disabled={!ready || busy || loading || !message.trim() || noStaged} onPress={() => void write('commit')} style={[pageStyles.button, (!ready || busy || loading || !message.trim() || noStaged) && styles.disabled]}>
              <Text style={pageStyles.buttonLabel}>Commit</Text>
            </Pressable>
          </View>
        </View>
      )}
    </View>
  );
};

export default GitPage;
