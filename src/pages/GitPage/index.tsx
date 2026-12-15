import type { GitFile, GitPaths } from '~/domain/interfaces/git.interface';

import React from 'react';
import { View, Text, FlatList, RefreshControl, Pressable, TextInput, Alert, ScrollView } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Stack, useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import pageStyles from '~/styles/page.styles';
import AppHeader from '~/components/commons/AppHeader';
import Card from '~/components/commons/Card';
import CircleButton from '~/components/commons/CircleButton';
import SheetSurface from '~/components/commons/SheetSurface';
import GitFileRow from '~/components/Git/GitFileRow';
import PillButton from '~/components/commons/PillButton';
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

  const openDiff = React.useCallback(
    (file: GitFile) => router.push({ pathname: '/diff', params: { host, tile, path: file.path } }),
    [router, host, tile]
  );

  const handleStageAll = () => void write('stage', { all: true });
  const handleUnstageAll = () => void write('unstage', { all: true });
  const handleCommit = () => void write('commit');

  const makeStageFn = (action: 'stage' | 'unstage', path: string) => () =>
    void write(action, { paths: [path] });

  const canAct = ready && !busy && !loading;

  const renderBranchCard = () =>
    git ? (
      <Card style={styles.branchCard}>
        <View style={styles.branchIcon}>
          <Feather name="git-branch" size={20} color={COLORS.strong} />
        </View>
        <View style={styles.branchInfo}>
          <Text style={styles.branchName} numberOfLines={1}>
            {git.branch || 'Detached HEAD'}
          </Text>
          <Text style={styles.branchTrack} numberOfLines={1}>
            {git.upstream
              ? git.ahead > 0
                ? `${git.upstream} · `
                : trackLabel(git)
              : 'No upstream'}
            {git.upstream && git.ahead > 0 ? (
              <Text style={styles.branchAhead}>{git.ahead} ahead</Text>
            ) : null}
          </Text>
        </View>
        {has('git.push') && git && (git.ahead > 0 || !git.upstream) && canAct ? (
          <Pressable
            accessibilityRole="button"
            onPress={confirmPush}
            style={styles.pushPill}
          >
            <Feather name="arrow-up" size={14} color={COLORS.window} />
            <Text style={styles.pushLabel}>Push</Text>
          </Pressable>
        ) : null}
      </Card>
    ) : null;

  const renderFileSection = (
    label: string,
    count: number,
    files: GitFile[],
    action: 'stage' | 'unstage'
  ) => (
    <View style={{ gap: 8 }}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionLabel}>
          {label} · {count}
        </Text>
        {has(`git.${action}`) && (
          <Pressable
            accessibilityRole="button"
            disabled={!canAct || files.length === 0}
            onPress={action === 'stage' ? handleStageAll : handleUnstageAll}
          >
            <Text
              style={[
                styles.sectionLink,
                (!canAct || files.length === 0) && styles.sectionLinkDisabled
              ]}
            >
              {action === 'stage' ? 'Stage all' : 'Unstage all'}
            </Text>
          </Pressable>
        )}
      </View>
      <View style={styles.fileGroup}>
        {files.map((file, i) => (
          <GitFileRow
            key={file.path}
            file={file}
            last={i === files.length - 1}
            onOpen={openDiff}
            action={
              has(`git.${action}`) && canAct ? (
                <CircleButton
                  icon={action === 'stage' ? 'plus' : 'minus'}
                  label={`${action === 'stage' ? 'Stage' : 'Unstage'} ${file.path}`}
                  size={40}
                  variant="transparent"
                  onPress={makeStageFn(action, file.path)}
                />
              ) : null
            }
          />
        ))}
      </View>
    </View>
  );

  if (!canWrite) {
    const renderHeader = () =>
      git ? (
        <View style={{ padding: 16, paddingBottom: 0 }}>
          {renderBranchCard()}
        </View>
      ) : null;

    return (
      <View style={[pageStyles.screen, { paddingBottom: insets.bottom }]}>
        <Stack.Screen options={{ headerShown: false }} />
        <AppHeader title="Git" subtitle={title} />
        {error && <Text style={pageStyles.error}>{error}</Text>}
        <SheetSurface>
          <FlatList
            data={git?.files ?? []}
            keyExtractor={(file) => file.path}
            ListHeaderComponent={renderHeader}
            renderItem={({ item }) => <GitFileRow file={item} onOpen={openDiff} />}
            refreshControl={
              <RefreshControl
                refreshing={loading}
                onRefresh={busy ? () => undefined : refresh}
                tintColor={COLORS.accent}
              />
            }
          />
        </SheetSurface>
      </View>
    );
  }

  return (
    <View style={[pageStyles.screen, { paddingBottom: insets.bottom }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <AppHeader title="Git" subtitle={title} />
      {error && <Text style={pageStyles.error}>{error}</Text>}
      {writeError && (
        <Text accessibilityLiveRegion="polite" style={pageStyles.error}>
          {writeError}
        </Text>
      )}
      <SheetSurface>
        <ScrollView
          contentContainerStyle={styles.content}
          refreshControl={
            <RefreshControl
              refreshing={loading}
              onRefresh={busy ? () => undefined : refresh}
              tintColor={COLORS.accent}
            />
          }
        >
          {renderBranchCard()}
          {git && renderFileSection('Staged', staged.length, staged, 'unstage')}
          {git && renderFileSection('Changes', changes.length, changes, 'stage')}
        </ScrollView>
        {has('git.commit') && (
          <View style={styles.commitArea}>
            {sha ? (
              <Text accessibilityLiveRegion="polite" style={styles.success}>
                Committed {sha}
              </Text>
            ) : null}
            <Card style={styles.inputCard}>
              <TextInput
                accessibilityLabel="Commit message"
                multiline
                placeholder="Commit message"
                placeholderTextColor={COLORS.dim}
                value={message}
                onChangeText={setMessage}
                style={styles.textInput}
              />
            </Card>
            <PillButton
              label={`Commit ${staged.length} ${staged.length === 1 ? 'file' : 'files'}`}
              variant="primary"
              disabled={!ready || busy || loading || !message.trim() || noStaged}
              onPress={handleCommit}
            />
          </View>
        )}
      </SheetSurface>
    </View>
  );
};

export default GitPage;
